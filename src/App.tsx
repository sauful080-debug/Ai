import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CloudOff,
  Lock,
  MessageCircleHeart,
  ShieldCheck,
  Volume2,
  VolumeX,
  Wifi,
  Wind,
} from 'lucide-react';
import { AnimatedSanctuaryBg } from './components/AnimatedSanctuaryBg';
import { BreathingStudio } from './components/BreathingStudio';
import { ChatSanctuary } from './components/ChatSanctuary';
import { LockScreen } from './components/LockScreen';
import { PrivacyVaultView } from './components/PrivacyVaultView';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  ChatMessage,
  MoodKey,
  MoodSnapshot,
  SanctuaryTab,
  UILang,
} from './types/sanctuary';
import { ambientAudio } from './utils/ambientSound';
import {
  getVaultMode,
  loadEncryptedVault,
  saveEncryptedVault,
  wipeAllVaultData,
} from './utils/cryptoVault';
import { UI_COPY } from './utils/i18n';
import { generateOfflineResponse } from './utils/offlineCompanion';
import { VoiceAction } from './utils/voiceCommands';

export default function App() {
  const [uiLang, setUiLang] = useState<UILang>(() => {
    const saved = localStorage.getItem('nirala_ui_lang');
    return saved === 'en' ? 'en' : 'bn';
  });
  const [activeTab, setActiveTab] = useState<SanctuaryTab>('chat');
  const [breathingAutoStart, setBreathingAutoStart] = useState(0);

  // Network + manual offline sanctuary mode
  const [browserOnline, setBrowserOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [manualOffline, setManualOffline] = useState(false);
  const isOfflineEffective = !browserOnline || manualOffline;

  // Vault lock & encryption state
  const [isLocked, setIsLocked] = useState(false);
  const [vaultReady, setVaultReady] = useState(false);
  const [vaultMode, setVaultMode] = useState<'device' | 'passphrase'>(() => getVaultMode());
  const sessionPassphraseRef = useRef<string | undefined>(undefined);

  // Sanctuary conversation & mood state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [moodHistory, setMoodHistory] = useState<MoodSnapshot[]>([]);
  const [preferredVoiceLang, setPreferredVoiceLang] = useState('bn-BD');
  const [isSending, setIsSending] = useState(false);

  // Audio controls
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  const t = UI_COPY[uiLang];

  useEffect(() => {
    localStorage.setItem('nirala_ui_lang', uiLang);
  }, [uiLang]);

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Initial vault load
  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await loadEncryptedVault();
      if (!mounted) return;
      if (result.status === 'locked') {
        setVaultMode('passphrase');
        setIsLocked(true);
      } else if (result.status === 'unlocked' && result.data) {
        setMessages(result.data.messages ?? []);
        setMoodHistory(result.data.moodHistory ?? []);
        if (result.data.preferredVoiceLang) {
          setPreferredVoiceLang(result.data.preferredVoiceLang);
        }
        setVaultMode(result.envelope?.mode ?? 'device');
        setIsLocked(false);
      } else {
        setIsLocked(false);
      }
      setVaultReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist encrypted state automatically whenever unlocked data changes
  const persistVault = useCallback(
    async (
      nextMessages: ChatMessage[],
      nextMoods: MoodSnapshot[],
      nextVoiceLang: string,
      explicitPassphrase?: string
    ) => {
      const passToUse =
        explicitPassphrase !== undefined ? explicitPassphrase : sessionPassphraseRef.current;
      const env = await saveEncryptedVault(
        {
          messages: nextMessages,
          moodHistory: nextMoods,
          preferredVoiceLang: nextVoiceLang,
        },
        passToUse
      );
      setVaultMode(env.mode);
    },
    []
  );

  const currentMood: MoodSnapshot | null = useMemo(() => {
    if (moodHistory.length === 0) return null;
    return moodHistory[moodHistory.length - 1];
  }, [moodHistory]);

  const speakCalmly = useCallback(
    async (text: string, langCode?: string) => {
      if (!voiceReplyEnabled || !text.trim()) return;

      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      if (!isOfflineEffective) {
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text }),
          });
          if (res.ok) {
            const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
            if (data.audioBase64) {
              const audio = new Audio(
                `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
              );
              activeAudioRef.current = audio;
              await audio.play();
              return;
            }
          }
        } catch {
          // Fall back to browser speech synthesis
        }
      }

      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 0.95;
        if (langCode === 'bn') utterance.lang = 'bn-BD';
        else if (langCode === 'hi') utterance.lang = 'hi-IN';
        else if (langCode === 'ar') utterance.lang = 'ar-SA';
        else utterance.lang = preferredVoiceLang || 'en-US';
        window.speechSynthesis.speak(utterance);
      }
    },
    [isOfflineEffective, preferredVoiceLang, voiceReplyEnabled]
  );

  const handleSendMessage = useCallback(
    async (text: string) => {
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text,
        timestamp: Date.now(),
      };

      const updatedWithUser = [...messages, userMsg];
      setMessages(updatedWithUser);
      setIsSending(true);
      await persistVault(updatedWithUser, moodHistory, preferredVoiceLang);

      try {
        let replyData: {
          reply: string;
          detectedLanguage: string;
          detectedMood: MoodKey;
          moodLabel: string;
          moodIntensity: number;
          suggestion: ChatMessage['suggestion'];
          isOfflineReply: boolean;
        } | null = null;

        if (!isOfflineEffective) {
          try {
            const res = await fetch('/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                messages: updatedWithUser.map((m) => ({
                  role: m.role,
                  content: m.content,
                })),
              }),
            });

            if (res.ok) {
              const json = await res.json();
              replyData = {
                reply: json.reply,
                detectedLanguage: json.detectedLanguage || 'en',
                detectedMood: json.detectedMood || 'neutral',
                moodLabel: json.moodLabel || '',
                moodIntensity: Number(json.moodIntensity) || 3,
                suggestion: json.suggestion,
                isOfflineReply: false,
              };
            }
          } catch {
            // Network dropped mid-request -> seamlessly fall back to offline engine
          }
        }

        if (!replyData) {
          const offline = generateOfflineResponse(text);
          replyData = {
            ...offline,
            isOfflineReply: true,
          };
        }

        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: replyData.reply,
          timestamp: Date.now(),
          mood: replyData.detectedMood,
          moodLabel: replyData.moodLabel,
          moodIntensity: replyData.moodIntensity,
          language: replyData.detectedLanguage,
          suggestion: replyData.suggestion,
          isOfflineReply: replyData.isOfflineReply,
        };

        const nextMoods: MoodSnapshot[] = [
          ...moodHistory,
          {
            mood: replyData.detectedMood,
            label: replyData.moodLabel,
            intensity: replyData.moodIntensity,
            timestamp: Date.now(),
          },
        ].slice(-30);

        const nextMessages = [...updatedWithUser, assistantMsg];
        setMessages(nextMessages);
        setMoodHistory(nextMoods);
        await persistVault(nextMessages, nextMoods, preferredVoiceLang);

        void speakCalmly(replyData.reply, replyData.detectedLanguage);
      } finally {
        setIsSending(false);
      }
    },
    [isOfflineEffective, messages, moodHistory, persistVault, preferredVoiceLang, speakCalmly]
  );

  const handleUnlock = async (passphrase: string): Promise<boolean> => {
    const res = await loadEncryptedVault(passphrase);
    if (res.status === 'unlocked' && res.data) {
      sessionPassphraseRef.current = passphrase;
      setMessages(res.data.messages ?? []);
      setMoodHistory(res.data.moodHistory ?? []);
      if (res.data.preferredVoiceLang) {
        setPreferredVoiceLang(res.data.preferredVoiceLang);
      }
      setIsLocked(false);
      return true;
    }
    return false;
  };

  const handleLockNow = () => {
    if (vaultMode === 'passphrase') {
      sessionPassphraseRef.current = undefined;
      setMessages([]);
      setMoodHistory([]);
      setIsLocked(true);
    } else {
      setActiveTab('vault');
    }
  };

  const handleEnablePassphrase = async (passphrase: string) => {
    sessionPassphraseRef.current = passphrase;
    await persistVault(messages, moodHistory, preferredVoiceLang, passphrase);
  };

  const handleRemovePassphrase = async () => {
    sessionPassphraseRef.current = undefined;
    const env = await saveEncryptedVault({
      messages,
      moodHistory,
      preferredVoiceLang,
    });
    setVaultMode(env.mode);
  };

  const handleWipeAll = () => {
    wipeAllVaultData();
    sessionPassphraseRef.current = undefined;
    setMessages([]);
    setMoodHistory([]);
    setVaultMode('device');
    setIsLocked(false);
  };

  const handleClearChat = async () => {
    setMessages([]);
    setMoodHistory([]);
    await persistVault([], [], preferredVoiceLang);
  };

  const handleChangeVoiceLang = async (lang: string) => {
    setPreferredVoiceLang(lang);
    await persistVault(messages, moodHistory, lang);
  };

  const handleToggleAmbient = () => {
    if (ambientOn) {
      ambientAudio.stop();
      setAmbientOn(false);
    } else {
      const started = ambientAudio.start();
      if (started) setAmbientOn(true);
    }
  };

  const handleVoiceAction = (action: Exclude<VoiceAction, null>) => {
    switch (action.type) {
      case 'open_breathing':
        setActiveTab('breathe');
        setBreathingAutoStart((n) => n + 1);
        break;
      case 'lock_vault':
        handleLockNow();
        break;
      case 'enable_offline':
        setManualOffline(true);
        break;
      case 'enable_online':
        setManualOffline(false);
        break;
      case 'toggle_voice_reply':
        setVoiceReplyEnabled((v) => !v);
        break;
      case 'clear_chat':
        void handleClearChat();
        break;
      case 'open_vault':
        setActiveTab('vault');
        break;
    }
  };

  if (!vaultReady) {
    return (
      <div className="min-h-screen bg-[#070B14]">
        <AnimatedSanctuaryBg mood="neutral" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-[#E8EEF8]">
      <AnimatedSanctuaryBg mood={currentMood?.mood ?? 'neutral'} />

      {isLocked ? (
        <LockScreen t={t} onUnlock={handleUnlock} onWipeAll={handleWipeAll} />
      ) : (
        <>
          {/* Top Bar Contract: strictly 3 zones */}
          <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-[#070B14]/75 backdrop-blur-xl">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
              {/* Zone 1: Brand Wordmark */}
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className="font-display text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.brand}
              </button>

              {/* Zone 2: Clean Single-Line Nav Links */}
              <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'chat'
                      ? 'text-sky-300 border-b border-sky-400'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {t.navChat}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('breathe')}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'breathe'
                      ? 'text-sky-300 border-b border-sky-400'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {t.navBreathe}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('vault')}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'vault'
                      ? 'text-sky-300 border-b border-sky-400'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {t.navVault}
                </button>
              </nav>

              {/* Zone 3: 1 Primary Action */}
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={handleLockNow}
                  className="inline-flex items-center gap-2 rounded-lg border border-sky-400/25 bg-sky-500/15 px-3.5 py-2 text-xs font-medium text-sky-200 transition-colors hover:bg-sky-500/25 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>{t.lockVault}</span>
                </button>
              </div>
            </div>
          </header>

          {/* Main Content Workspace */}
          <main className="relative z-10 mx-auto max-w-6xl px-4 pt-5 sm:px-6">
            {/* Workspace Toolbar (Mode toggles, Language, Sound, Install) */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setManualOffline((v) => !v)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isOfflineEffective
                      ? 'border-sky-400/35 bg-sky-500/15 text-sky-200'
                      : 'border-slate-800 bg-[#0C1322]/80 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {isOfflineEffective ? (
                    <CloudOff className="h-3.5 w-3.5" />
                  ) : (
                    <Wifi className="h-3.5 w-3.5 text-sky-400" />
                  )}
                  <span>{isOfflineEffective ? t.offlineModeOn : t.onlineModeOn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAmbient}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    ambientOn
                      ? 'border-sky-400/35 bg-sky-500/15 text-sky-200'
                      : 'border-slate-800 bg-[#0C1322]/80 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {ambientOn ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <span>{ambientOn ? t.ambientSoundOn : t.ambientSoundOff}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <PWAInstallButton label={t.installAppBtn} />

                <div className="inline-flex items-center rounded-lg border border-slate-800 bg-[#0C1322]/80 p-0.5">
                  <button
                    type="button"
                    onClick={() => setUiLang('bn')}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      uiLang === 'bn'
                        ? 'bg-sky-500/20 text-sky-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    বাংলা
                  </button>
                  <button
                    type="button"
                    onClick={() => setUiLang('en')}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      uiLang === 'en'
                        ? 'bg-sky-500/20 text-sky-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
            </div>

            {activeTab === 'chat' && (
              <ChatSanctuary
                t={t}
                messages={messages}
                currentMood={currentMood}
                isOfflineEffective={isOfflineEffective}
                isSending={isSending}
                voiceReplyEnabled={voiceReplyEnabled}
                preferredVoiceLang={preferredVoiceLang}
                onChangeVoiceLang={handleChangeVoiceLang}
                onToggleVoiceReply={() => setVoiceReplyEnabled((v) => !v)}
                onSendMessage={handleSendMessage}
                onClearChat={() => void handleClearChat()}
                onVoiceAction={handleVoiceAction}
                onOpenBreathing={() => setActiveTab('breathe')}
                onOpenVault={() => setActiveTab('vault')}
              />
            )}

            {activeTab === 'breathe' && (
              <BreathingStudio t={t} autoStartSignal={breathingAutoStart} />
            )}

            {activeTab === 'vault' && (
              <PrivacyVaultView
                t={t}
                vaultMode={vaultMode}
                onEnablePassphrase={handleEnablePassphrase}
                onRemovePassphrase={handleRemovePassphrase}
                onWipeAll={handleWipeAll}
              />
            )}
          </main>

          {/* Mobile Thumb-Zone Bottom Bar (<= 15% aggregate sticky cap) */}
          <nav className="fixed bottom-0 left-0 right-0 z-30 grid h-14 grid-cols-3 border-t border-slate-800/80 bg-[#070B14]/90 backdrop-blur-xl md:hidden">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                activeTab === 'chat' ? 'text-sky-300' : 'text-slate-400'
              }`}
            >
              <MessageCircleHeart className="h-4 w-4" />
              <span>{t.navChat}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('breathe')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                activeTab === 'breathe' ? 'text-sky-300' : 'text-slate-400'
              }`}
            >
              <Wind className="h-4 w-4" />
              <span>{t.navBreathe}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vault')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                activeTab === 'vault' ? 'text-sky-300' : 'text-slate-400'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t.navVault}</span>
            </button>
          </nav>
        </>
      )}
    </div>
  );
}
