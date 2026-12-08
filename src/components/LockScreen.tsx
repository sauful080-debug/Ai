import React, { useState } from 'react';
import { Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { UIStrings } from '../utils/i18n';

interface LockScreenProps {
  t: UIStrings;
  onUnlock: (passphrase: string) => Promise<boolean>;
  onWipeAll: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ t, onUnlock, onWipeAll }) => {
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim() || unlocking) return;
    setUnlocking(true);
    setError(false);
    const ok = await onUnlock(passphrase);
    if (!ok) {
      setError(true);
    }
    setUnlocking(false);
  };

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-800/90 bg-[#0D1424]/90 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-500/10 text-sky-300">
          <Lock className="h-6 w-6" />
        </div>

        <h1 className="font-display text-center text-2xl font-semibold tracking-tight text-slate-100">
          {t.lockedTitle}
        </h1>
        <p className="mt-2.5 text-center text-sm leading-relaxed text-slate-400">
          {t.lockedSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <input
              type="password"
              value={passphrase}
              onChange={(e) => {
                setPassphrase(e.target.value);
                if (error) setError(false);
              }}
              placeholder={t.unlockPlaceholder}
              autoFocus
              className="w-full rounded-xl border border-slate-800 bg-[#070B14]/80 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-sky-400/50 focus:ring-2 focus:ring-sky-500/20"
            />
            {error && (
              <p className="mt-2 text-xs text-rose-300" role="alert">
                {t.unlockError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={unlocking || !passphrase.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500/90 px-4 py-3 text-sm font-medium text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{t.unlockBtn}</span>
          </button>
        </form>

        <div className="mt-7 border-t border-slate-800/80 pt-5 text-center">
          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.forgotWipeBtn}</span>
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-rose-300">{t.confirmClearText}</p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="button"
                  onClick={onWipeAll}
                  className="rounded-lg bg-rose-500/20 border border-rose-400/30 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                >
                  {t.confirmWipeBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
