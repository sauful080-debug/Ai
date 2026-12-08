export type VoiceAction =
  | { type: 'open_breathing' }
  | { type: 'lock_vault' }
  | { type: 'enable_offline' }
  | { type: 'enable_online' }
  | { type: 'toggle_voice_reply' }
  | { type: 'clear_chat' }
  | { type: 'open_vault' }
  | null;

export function parseVoiceCommand(transcript: string): VoiceAction {
  const t = transcript.trim().toLowerCase();
  if (!t) return null;

  // Breathing / calm commands
  if (
    /^(start breathing|open breathing|breathing exercise|calm me down|breathe|শ্বাস-প্রশ্বাস শুরু করো|শ্বাস প্রশ্বাস শুরু করো|প্রশান্তি অনুশীলন|শ্বাস-প্রশ্বাস)$/i.test(
      t
    ) ||
    /(শ্বাস[- ]প্রশ্বাস শুরু|breathing exercise|start breathing)/i.test(t)
  ) {
    return { type: 'open_breathing' };
  }

  // Lock vault commands
  if (
    /^(lock vault|lock sanctuary|lock now|ভল্ট লক করো|ভল্ট লক|লক করো)$/i.test(t) ||
    /(lock vault|ভল্ট লক)/i.test(t)
  ) {
    return { type: 'lock_vault' };
  }

  // Offline mode commands
  if (
    /^(offline mode|switch to offline|go offline|অফলাইন মোড|অফলাইন চালু করো)$/i.test(t) ||
    /(offline mode|অফলাইন মোড)/i.test(t)
  ) {
    return { type: 'enable_offline' };
  }

  if (/^(online mode|go online|অনলাইন মোড)$/i.test(t)) {
    return { type: 'enable_online' };
  }

  // Open privacy vault
  if (/^(open vault|privacy vault|গোপনীয়তা ভল্ট|ভল্ট খোলো)$/i.test(t)) {
    return { type: 'open_vault' };
  }

  // Clear chat
  if (/^(clear chat|clear conversation|আলাপ মুছুন|কথা মুছে ফেলো)$/i.test(t)) {
    return { type: 'clear_chat' };
  }

  // Voice reply toggle
  if (/^(read aloud|voice reply|পড়ে শোনাও|ভয়েস উত্তর)$/i.test(t)) {
    return { type: 'toggle_voice_reply' };
  }

  return null;
}

export const VOICE_LANGUAGES = [
  { code: 'bn-BD', label: 'বাংলা (BD)' },
  { code: 'bn-IN', label: 'বাংলা (IN)' },
  { code: 'en-US', label: 'English' },
  { code: 'hi-IN', label: 'हिन्दी' },
  { code: 'ar-SA', label: 'العربية' },
  { code: 'es-ES', label: 'Español' },
  { code: 'fr-FR', label: 'Français' },
];
