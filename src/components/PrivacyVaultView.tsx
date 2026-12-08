import React, { useState } from 'react';
import { Download, Eye, EyeOff, KeyRound, Lock, ShieldCheck, Trash2, Unlock } from 'lucide-react';
import { EncryptedEnvelope } from '../types/sanctuary';
import { getRawVaultEnvelope } from '../utils/cryptoVault';
import { UIStrings } from '../utils/i18n';

interface PrivacyVaultViewProps {
  t: UIStrings;
  vaultMode: 'device' | 'passphrase';
  onEnablePassphrase: (passphrase: string) => Promise<void>;
  onRemovePassphrase: () => Promise<void>;
  onWipeAll: () => void;
}

export const PrivacyVaultView: React.FC<PrivacyVaultViewProps> = ({
  t,
  vaultMode,
  onEnablePassphrase,
  onRemovePassphrase,
  onWipeAll,
}) => {
  const [pass1, setPass1] = useState('');
  const [pass2, setPass2] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [showCipher, setShowCipher] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [saving, setSaving] = useState(false);

  const envelope: EncryptedEnvelope | null = getRawVaultEnvelope();

  const handleSetPassphrase = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (pass1.trim().length < 4) {
      setFeedback({ type: 'error', text: t.passphraseTooShort });
      return;
    }
    if (pass1 !== pass2) {
      setFeedback({ type: 'error', text: t.passphraseMismatch });
      return;
    }

    setSaving(true);
    await onEnablePassphrase(pass1.trim());
    setPass1('');
    setPass2('');
    setSaving(false);
    setFeedback({ type: 'success', text: t.passphraseSaved });
  };

  const handleExportEncrypted = () => {
    const raw = getRawVaultEnvelope();
    if (!raw) return;
    const blob = new Blob([JSON.stringify(raw, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nirala-encrypted-vault-${new Date().toISOString().slice(0, 10)}.nirala.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-24 md:pb-10">
      <div className="max-w-2xl">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl text-balance">
          {t.vaultTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {t.vaultSubtitle}
        </p>
      </div>

      {/* Protection Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/80 bg-[#0D1424]/75 p-5 backdrop-blur-md">
          <div className="flex items-center gap-2.5 text-xs font-medium text-sky-300">
            <ShieldCheck className="h-4 w-4" />
            <span>{t.encryptionStatus}</span>
          </div>
          <p className="mt-2.5 text-sm font-medium text-slate-100">
            {vaultMode === 'passphrase' ? t.encryptionModePassphrase : t.encryptionModeDevice}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0D1424]/75 p-5 backdrop-blur-md">
          <div className="flex items-center gap-2.5 text-xs font-medium text-sky-300">
            <Lock className="h-4 w-4" />
            <span>{t.serverStorageLabel}</span>
          </div>
          <p className="mt-2.5 text-sm font-medium text-slate-100">
            {t.serverStorageValue}
          </p>
        </div>
      </div>

      {/* Passphrase Configuration */}
      <section className="rounded-3xl border border-slate-800/80 bg-[#0D1424]/75 p-6 sm:p-8 backdrop-blur-md">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-500/10 text-sky-300">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              {t.setPassphraseTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {t.setPassphraseDesc}
            </p>
          </div>
        </div>

        <form onSubmit={handleSetPassphrase} className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="password"
            value={pass1}
            onChange={(e) => setPass1(e.target.value)}
            placeholder={t.passphrasePlaceholder}
            className="rounded-xl border border-slate-800 bg-[#070B14]/80 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-400/50"
          />
          <input
            type="password"
            value={pass2}
            onChange={(e) => setPass2(e.target.value)}
            placeholder={t.confirmPassphrasePlaceholder}
            className="rounded-xl border border-slate-800 bg-[#070B14]/80 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-400/50"
          />

          <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sky-500/90 px-5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{t.enablePassLockBtn}</span>
            </button>

            {vaultMode === 'passphrase' && (
              <button
                type="button"
                onClick={onRemovePassphrase}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Unlock className="h-3.5 w-3.5" />
                <span>{t.removePassLockBtn}</span>
              </button>
            )}
          </div>
        </form>

        {feedback && (
          <p
            className={`mt-3 text-xs ${
              feedback.type === 'error' ? 'text-rose-300' : 'text-sky-300'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </section>

      {/* Live Ciphertext Inspection + Export/Wipe */}
      <section className="rounded-3xl border border-slate-800/80 bg-[#0D1424]/75 p-6 sm:p-8 backdrop-blur-md space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="font-display text-base font-semibold text-slate-100">
              {t.cipherPreviewTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {t.cipherPreviewDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCipher((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showCipher ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showCipher ? t.hideCipherBtn : t.showCipherBtn}</span>
          </button>
        </div>

        {showCipher && (
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#050811] p-4 font-mono text-[11px] leading-relaxed text-sky-300/85">
            {envelope ? (
              <pre className="whitespace-pre-wrap break-all">
                {JSON.stringify(
                  {
                    algorithm: envelope.algorithm,
                    kdf: envelope.kdf,
                    mode: envelope.mode,
                    iv: envelope.iv,
                    salt: envelope.salt ?? null,
                    ciphertextPreview: envelope.ciphertext.slice(0, 240) + (envelope.ciphertext.length > 240 ? '...' : ''),
                    totalEncryptedBytes: envelope.ciphertext.length,
                  },
                  null,
                  2
                )}
              </pre>
            ) : (
              <span>No encrypted records written yet. Start chatting to create your encrypted vault.</span>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-5">
          <button
            type="button"
            onClick={handleExportEncrypted}
            disabled={!envelope}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.exportBackupBtn}</span>
          </button>

          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.wipeAllBtn}</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmWipe(false)}
                className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  onWipeAll();
                  setConfirmWipe(false);
                }}
                className="rounded-xl bg-rose-500/90 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
              >
                {t.confirmWipeBtn}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
