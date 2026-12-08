export type MoodKey =
  | 'anxious'
  | 'sad'
  | 'overwhelmed'
  | 'lonely'
  | 'frustrated'
  | 'tired'
  | 'hopeful'
  | 'calm'
  | 'neutral';

export type SuggestionType = 'breathing' | 'grounding' | 'reflection' | 'rest' | 'none';

export interface GentleSuggestion {
  type: SuggestionType;
  title: string;
  guidance: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  mood?: MoodKey;
  moodLabel?: string;
  moodIntensity?: number;
  language?: string;
  suggestion?: GentleSuggestion;
  isOfflineReply?: boolean;
}

export interface MoodSnapshot {
  mood: MoodKey;
  label: string;
  intensity: number;
  timestamp: number;
}

export type UILang = 'bn' | 'en';

export type SanctuaryTab = 'chat' | 'breathe' | 'vault';

export interface EncryptedEnvelope {
  version: 1;
  mode: 'device' | 'passphrase';
  algorithm: 'AES-GCM-256';
  kdf: 'PBKDF2-SHA256' | 'RAW-256';
  iterations?: number;
  salt?: string;
  iv: string;
  ciphertext: string;
  updatedAt: number;
}

export interface SanctuaryData {
  messages: ChatMessage[];
  moodHistory: MoodSnapshot[];
  preferredVoiceLang: string;
}
