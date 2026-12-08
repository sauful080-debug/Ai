import React, { useEffect, useRef, useState } from 'react';
import {
  HeartHandshake,
  Lock,
  Mic,
  MicOff,
  Send,
  Shield,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { ChatMessage, MoodKey, MoodSnapshot } from '../types/sanctuary';
import { UIStrings } from '../utils/i18n';
import { parseVoiceCommand, VOICE_LANGUAGES, VoiceAction } from '../utils/voiceCommands';

interface ChatSanctuaryProps {
  t: UIStrings;
  messages: ChatMessage[];
  currentMood: MoodSnapshot | null;
  isOfflineEffective: boolean;
  isSending: boolean;
  voiceReplyEnabled: boolean;
  preferredVoiceLang: string;
  onChangeVoiceLang: (lang: string) => void;
  onToggleVoiceReply: () => void;
  onSendMessage: (text: string) => Promise<void>;
  onClearChat: () => void;
  onVoiceAction: (action: Exclude<VoiceAction, null>) => void;
  onOpenBreathing: () => void;
  onOpenVault: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const ChatSanctuary: React.FC<ChatSanctuaryProps> = ({
  t,
  messages,
  currentMood,
  isOfflineEffective,
  isSending,
  voiceReplyEnabled,
  preferredVoiceLang,
  onChangeVoiceLang,
  onToggleVoiceReply,
  onSendMessage,
  onClearChat,
  onVoiceAction,
  onOpenBreathing,
  onOpenVault,
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  const handleSubmittedText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const action = parseVoiceCommand(trimmed);
    if (action) {
      setInput('');
      setVoiceFeedback(trimmed);
      window.setTimeout(() => setVoiceFeedback(null), 2600);
      onVoiceAction(action);
      return;
    }

    setInput('');
    await onSendMessage(trimmed);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSubmittedText(input);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  };

  const startFallbackRecorder = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setIsListening(false);

        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400 || isOfflineEffective) return;

        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              resolve(result.split(',')[1] ?? '');
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as { text?: string };
            if (data.text?.trim()) {
              await handleSubmittedText(data.text.trim());
            }
          }
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const toggleMic = () => {
    if (isListening) {
      stopListening();
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = preferredVoiceLang;
        rec.interimResults = true;
        rec.continuous = false;

        let latestTranscript = '';

        rec.onresult = (event) => {
          let combined = '';
          let isFinal = false;
          for (let i = 0; i < event.results.length; i++) {
            combined += event.results[i][0].transcript;
            if (event.results[i].isFinal) isFinal = true;
          }
          latestTranscript = combined;
          setInput(combined);
          if (isFinal && combined.trim()) {
            rec.stop();
            recognitionRef.current = null;
            setIsListening(false);
            void handleSubmittedText(combined);
          }
        };

        rec.onerror = () => {
          recognitionRef.current = null;
          setIsListening(false);
          if (!isOfflineEffective) {
            void startFallbackRecorder();
          }
        };

        rec.onend = () => {
          recognitionRef.current = null;
          setIsListening(false);
          if (latestTranscript.trim() && !isSending) {
            // Wait slightly in case onresult final already handled it
          }
        };

        recognitionRef.current = rec;
        rec.start();
        setIsListening(true);
        return;
      } catch {
        // Fallback to MediaRecorder
      }
    }

    void startFallbackRecorder();
  };

  const activeMoodKey: MoodKey = currentMood?.mood ?? 'neutral';

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12 pb-20 md:pb-4">
      {/* Main Conversational Sanctuary */}
      <section className="lg:col-span-8 flex min-h-[68vh] max-h-[78vh] flex-col rounded-3xl border border-slate-800/80 bg-[#0C1322]/75 backdrop-blur-xl shadow-2xl">
        {/* Subtle Workspace Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/70 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Shield className="h-3.5 w-3.5 text-sky-400/80" />
            <span>{t.privacyNote}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="voice-lang-select">
              {t.speechLangLabel}
            </label>
            <select
              id="voice-lang-select"
              value={preferredVoiceLang}
              onChange={(e) => onChangeVoiceLang(e.target.value)}
              className="rounded-lg border border-slate-800 bg-[#070B14]/90 px-2.5 py-1.5 text-xs text-slate-300 outline-none focus:border-sky-400/50 cursor-pointer"
            >
              {VOICE_LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onToggleVoiceReply}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                voiceReplyEnabled
                  ? 'border-sky-400/35 bg-sky-500/15 text-sky-200'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {voiceReplyEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span>{voiceReplyEnabled ? t.voiceReplyOn : t.voiceReplyOff}</span>
            </button>

            {messages.length > 0 && (
              !confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  title={t.clearChatBtn}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:text-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.clearChatBtn}</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearChat();
                      setConfirmClear(false);
                    }}
                    className="rounded-lg bg-rose-500/20 border border-rose-400/30 px-2.5 py-1 text-xs font-medium text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                  >
                    {t.confirmClearText}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                </div>
              )
            )}
          </div>
        </div>

        {/* Conversation Feed */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col items-center justify-center py-8 text-center">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-500/10 text-sky-300">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl text-balance">
                {t.heroTitle}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                {t.heroSubtitle}
              </p>

              <div className="mt-8 w-full text-left">
                <p className="mb-3 text-xs font-medium text-slate-400">
                  {t.quickPromptsTitle}
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {t.quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void handleSubmittedText(prompt)}
                      className="rounded-2xl border border-slate-800/90 bg-[#080E1B]/80 p-3.5 text-left text-xs leading-relaxed text-slate-300 transition-colors hover:border-sky-400/35 hover:bg-sky-500/10 cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#162744] text-slate-100 border border-sky-400/20'
                        : 'bg-[#090F1D]/90 text-slate-200 border border-slate-800/80'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>

                    {!isUser && msg.suggestion && msg.suggestion.type !== 'none' && (
                      <div className="mt-3.5 rounded-xl border border-sky-400/20 bg-sky-500/[0.06] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-sky-200">
                            {msg.suggestion.title}
                          </span>
                          {msg.suggestion.type === 'breathing' || msg.suggestion.type === 'grounding' ? (
                            <button
                              type="button"
                              onClick={onOpenBreathing}
                              className="text-xs font-medium text-sky-300 underline decoration-sky-400/40 underline-offset-4 hover:text-sky-200 cursor-pointer"
                            >
                              {t.startExerciseBtn}
                            </button>
                          ) : null}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {msg.suggestion.guidance}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Unboxed quiet metadata line */}
                  <div className="mt-1.5 flex items-center gap-2 px-1 text-[11px] text-slate-500 tabular-nums">
                    <span>
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {!isUser && msg.moodLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{msg.moodLabel}</span>
                      </>
                    )}
                    {!isUser && msg.isOfflineReply && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{t.offlineBadgeText}</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isSending && (
            <div className="flex items-start">
              <div className="rounded-2xl border border-slate-800/80 bg-[#090F1D]/90 px-4 py-3 text-xs text-slate-400">
                {t.thinkingText}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input & Voice Command Bar */}
        <div className="border-t border-slate-800/70 p-4">
          {(isListening || isTranscribing || voiceFeedback) && (
            <div className="mb-2.5 flex items-center justify-between rounded-xl border border-sky-400/25 bg-sky-500/10 px-3.5 py-2 text-xs text-sky-200">
              <span>
                {isListening
                  ? t.listeningText
                  : isTranscribing
                    ? t.transcribingText
                    : voiceFeedback}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmitForm} className="flex items-end gap-2.5">
            <button
              type="button"
              onClick={toggleMic}
              aria-label={isListening ? t.stopMicLabel : t.micLabel}
              title={isListening ? t.stopMicLabel : t.micLabel}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                isListening
                  ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                  : 'border-slate-800 bg-[#080D19] text-slate-300 hover:border-sky-400/40 hover:text-sky-200'
              }`}
            >
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmittedText(input);
                }
              }}
              placeholder={t.inputPlaceholder}
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-800 bg-[#080D19]/90 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-sky-400/50"
            />

            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label={t.sendLabel}
              className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-500/90 px-4 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t.sendLabel}</span>
            </button>
          </form>

          <p className="mt-2 text-[11px] text-slate-500">{t.voiceHint}</p>
        </div>
      </section>

      {/* Right Mood & Guidance Panel */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="rounded-3xl border border-slate-800/80 bg-[#0C1322]/75 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-slate-200">
              {t.currentMoodHeading}
            </h2>
            <Sparkles className="h-4 w-4 text-sky-400/80" />
          </div>

          {currentMood ? (
            <div className="mt-4 space-y-4">
              <div>
                <p className="font-display text-xl font-semibold text-sky-200">
                  {currentMood.label || t.moodNames[activeMoodKey]}
                </p>
                <div className="mt-2 flex items-center gap-1.5" aria-label={`Intensity ${currentMood.intensity} of 5`}>
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <span
                      key={lvl}
                      className={`h-1.5 flex-1 rounded-full ${
                        lvl <= currentMood.intensity ? 'bg-sky-400/85' : 'bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800/70 pt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onOpenBreathing}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-sky-500/10 px-4 py-2 text-xs font-medium text-sky-200 transition-colors hover:bg-sky-500/20 cursor-pointer"
                >
                  <Wind className="h-4 w-4" />
                  <span>{t.startExerciseBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenVault}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  <span>{t.newReflectionBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              {t.noMoodYet}
            </p>
          )}
        </div>

        {/* Voice Command Quick Reference */}
        <div className="rounded-3xl border border-slate-800/80 bg-[#0C1322]/75 p-6 backdrop-blur-xl">
          <h2 className="font-display text-sm font-semibold text-slate-200">
            {t.voiceCommandsTitle}
          </h2>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-400">
            {t.voiceCommandsList.map((cmd) => (
              <li key={cmd} className="border-b border-slate-800/50 pb-2 last:border-b-0 last:pb-0">
                {cmd}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
};
