import { MoodKey, UILang } from '../types/sanctuary';

export interface UIStrings {
  brand: string;
  navChat: string;
  navBreathe: string;
  navVault: string;
  lockVault: string;
  heroTitle: string;
  heroSubtitle: string;
  privacyNote: string;
  offlineModeOn: string;
  onlineModeOn: string;
  toggleOfflineLabel: string;
  voiceReplyOn: string;
  voiceReplyOff: string;
  ambientSoundOn: string;
  ambientSoundOff: string;
  listeningText: string;
  transcribingText: string;
  thinkingText: string;
  inputPlaceholder: string;
  sendLabel: string;
  micLabel: string;
  stopMicLabel: string;
  voiceHint: string;
  quickPromptsTitle: string;
  quickPrompts: string[];
  currentMoodHeading: string;
  noMoodYet: string;
  startExerciseBtn: string;
  newReflectionBtn: string;
  clearChatBtn: string;
  confirmClearText: string;
  installAppBtn: string;
  breatheTitle: string;
  breatheSubtitle: string;
  breathe478: string;
  breathe478Desc: string;
  breatheBox: string;
  breatheBoxDesc: string;
  groundingTitle: string;
  groundingDesc: string;
  inhale: string;
  hold: string;
  exhale: string;
  restPhase: string;
  startSession: string;
  pauseSession: string;
  resetSession: string;
  cycleCount: string;
  groundingSteps: { count: string; sense: string; prompt: string }[];
  groundingDone: string;
  vaultTitle: string;
  vaultSubtitle: string;
  encryptionStatus: string;
  encryptionModeDevice: string;
  encryptionModePassphrase: string;
  serverStorageLabel: string;
  serverStorageValue: string;
  setPassphraseTitle: string;
  setPassphraseDesc: string;
  passphrasePlaceholder: string;
  confirmPassphrasePlaceholder: string;
  enablePassLockBtn: string;
  removePassLockBtn: string;
  passphraseMismatch: string;
  passphraseTooShort: string;
  passphraseSaved: string;
  cipherPreviewTitle: string;
  cipherPreviewDesc: string;
  showCipherBtn: string;
  hideCipherBtn: string;
  exportBackupBtn: string;
  wipeAllBtn: string;
  confirmWipeBtn: string;
  cancelBtn: string;
  lockedTitle: string;
  lockedSubtitle: string;
  unlockPlaceholder: string;
  unlockBtn: string;
  unlockError: string;
  forgotWipeBtn: string;
  voiceCommandsTitle: string;
  voiceCommandsList: string[];
  speechLangLabel: string;
  offlineBadgeText: string;
  offlineGreeting: string;
  moodNames: Record<MoodKey, string>;
}

export const UI_COPY: Record<UILang, UIStrings> = {
  bn: {
    brand: 'নিরালা',
    navChat: 'অভয়াশ্রম',
    navBreathe: 'প্রশান্তি',
    navVault: 'গোপনীয়তা',
    lockVault: 'লক করুন',
    heroTitle: 'মন খুলে কথা বলুন, আপনি একা নন।',
    heroSubtitle:
      'এখানে কোনো বিচার নেই, তাড়াহুড়ো নেই। যেকোনো ভাষায় নিজের মনের কথা বলুন বা লিখে জানান—সবকিছু আপনার ডিভাইসে এনক্রিপ্টেড অবস্থায় সুরক্ষিত থাকবে।',
    privacyNote: 'আপনার কথা কেবল আপনার ডিভাইসেই এনক্রিপ্টেড থাকে',
    offlineModeOn: 'অফলাইন অভয়াশ্রম সক্রিয়',
    onlineModeOn: 'অনলাইন সহানুভূতি মোড',
    toggleOfflineLabel: 'অফলাইন মোড',
    voiceReplyOn: 'ভয়েস উত্তর চালু',
    voiceReplyOff: 'ভয়েস উত্তর বন্ধ',
    ambientSoundOn: 'মৃদু বৃষ্টি-ধ্বনি চালু',
    ambientSoundOff: 'প্রশান্তির ধ্বনি',
    listeningText: 'মন দিয়ে শুনছি... কথা বলুন',
    transcribingText: 'আপনার কথা বুঝে নিচ্ছি...',
    thinkingText: 'আপনার অনুভূতি গভীরভাবে ভাবছি...',
    inputPlaceholder: 'মনের কথা লিখুন বা মাইকে বলুন (যেকোনো ভাষায়)...',
    sendLabel: 'পাঠান',
    micLabel: 'ভয়েস কমান্ড / কথা বলুন',
    stopMicLabel: 'বলা থামান',
    voiceHint: 'ভয়েস কমান্ড: "শ্বাস-প্রশ্বাস শুরু করো", "ভল্ট লক করো", "অফলাইন মোড"',
    quickPromptsTitle: 'কথা শুরু করতে চাইলে',
    quickPrompts: [
      'আজ মনটা খুব ভারী লাগছে, কারো সাথে কথা বলতে ইচ্ছে করছে।',
      'ভবিষ্যৎ নিয়ে খুব দুশ্চিন্তা হচ্ছে, মাথা শান্ত করতে পারছি না।',
      'সারাদিন অনেক ক্লান্ত, একটু শান্তির পরামর্শ দাও।',
      'I feel overwhelmed today and need someone to listen patiently.',
    ],
    currentMoodHeading: 'অনুভূতির অবস্থা',
    noMoodYet: 'আপনি কথা বললে আপনার মনের অবস্থা অনুযায়ী এখানে পরামর্শ দেখা যাবে।',
    startExerciseBtn: 'শ্বাস-প্রশ্বাস অনুশীলন শুরু করুন',
    newReflectionBtn: 'গোপনীয়তা ভল্ট দেখুন',
    clearChatBtn: 'আলাপ মুছুন',
    confirmClearText: 'নিশ্চিত? মুছলে ফিরে পাওয়া যাবে না',
    installAppBtn: 'অ্যাপ ইনস্টল',
    breatheTitle: 'মন শান্ত করার শ্বাস-প্রশ্বাস ও গ্রাউন্ডিং',
    breatheSubtitle: 'অস্থিরতা বা ক্লান্তি কমিয়ে নিজেকে বর্তমান মুহূর্তে ফিরিয়ে আনুন। এটি অফলাইনেও সম্পূর্ণ কাজ করে।',
    breathe478: '৪-৭-৮ প্রশান্তি শ্বাস',
    breathe478Desc: 'উদ্বেগ ও ঘুমের সমস্যার জন্য গভীর প্রশান্তিদায়ক ছন্দ',
    breatheBox: 'বক্স ব্রিদিং (৪-৪-৪-৪)',
    breatheBoxDesc: 'মানসিক চাপ ও অস্থিরতা নিয়ন্ত্রণের সুষম ছন্দ',
    groundingTitle: '৫-৪-৩-২-১ গ্রাউন্ডিং অনুশীলন',
    groundingDesc: 'মন ছোটাছুটি করলে পাঁচটি ইন্দ্রিয়ের মাধ্যমে স্থির হন',
    inhale: 'ধীরে শ্বাস নিন',
    hold: 'শ্বাস ধরে রাখুন',
    exhale: 'ধীরে শ্বাস ছাড়ুন',
    restPhase: 'বিরতি ও শিথিলতা',
    startSession: 'শুরু করুন',
    pauseSession: 'থামান',
    resetSession: 'পুনরায়',
    cycleCount: 'সম্পন্ন চক্র',
    groundingSteps: [
      { count: '৫', sense: 'চোখে দেখা', prompt: 'আপনার আশেপাশে থাকা ৫টি শান্ত জিনিস খেয়াল করুন।' },
      { count: '৪', sense: 'স্পর্শ অনুভব', prompt: 'হাতে বা শরীরে অনুভব করতে পারেন এমন ৪টি জিনিস ছুঁয়ে দেখুন।' },
      { count: '৩', sense: 'শব্দ শোনা', prompt: 'চারপাশের ৩টি মৃদু শব্দ মন দিয়ে শুনুন।' },
      { count: '২', sense: 'ঘ্রাণ নেওয়া', prompt: 'বাতাসের ২টি পরিচিত ঘ্রাণ বা সতেজতা অনুভব করুন।' },
      { count: '১', sense: 'কৃতজ্ঞতা ও স্বস্তি', prompt: 'নিজের জন্য একটি শান্ত, সদয় কথা মনে মনে বলুন।' },
    ],
    groundingDone: 'চমৎকার। আপনি নিজেকে বর্তমান মুহূর্তে ফিরিয়ে এনেছেন।',
    vaultTitle: 'গোপনীয়তা ও এনক্রিপশন ভল্ট',
    vaultSubtitle: 'আপনার সব কথা ও অনুভূতির রেকর্ড আপনার ডিভাইসেই AES-256-GCM দ্বারা এনক্রিপ্টেড থাকে। সার্ভারে কিছুই সংরক্ষণ হয় না।',
    encryptionStatus: 'সুরক্ষা অবস্থা',
    encryptionModeDevice: 'সক্রিয় · ডিভাইস-ভিত্তিক AES-256-GCM এনক্রিপশন',
    encryptionModePassphrase: 'সক্রিয় · ব্যক্তিগত পাসকোড লক (PBKDF2 + AES-256-GCM)',
    serverStorageLabel: 'সার্ভার ডেটা সংরক্ষণ',
    serverStorageValue: '০ বাইট (কোনো লগ বা ক্লাউড সেভ নেই)',
    setPassphraseTitle: 'ব্যক্তিগত পাসওয়ার্ড / পিন লক সেট করুন',
    setPassphraseDesc: 'পাসওয়ার্ড সেট করলে আপনার ছাড়া অন্য কেউ এই ব্রাউজার খুললেও আপনার লেখা পড়তে পারবে না।',
    passphrasePlaceholder: 'নতুন পাসওয়ার্ড বা পিন লিখুন (কমপক্ষে ৪ অক্ষর)',
    confirmPassphrasePlaceholder: 'পাসওয়ার্ডটি পুনরায় লিখুন',
    enablePassLockBtn: 'পাসওয়ার্ড লক সক্রিয় করুন',
    removePassLockBtn: 'পাসওয়ার্ড লক সরিয়ে ডিভাইস কী ব্যবহার করুন',
    passphraseMismatch: 'দুটি পাসওয়ার্ড একরকম হয়নি।',
    passphraseTooShort: 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।',
    passphraseSaved: 'আপনার ভল্ট ব্যক্তিগত পাসওয়ার্ড দিয়ে এনক্রিপ্ট করা হয়েছে।',
    cipherPreviewTitle: 'সরাসরি এনক্রিপশন প্রমাণ (লোকাল স্টোরেজ)',
    cipherPreviewDesc: 'আপনার ডিভাইসের স্টোরেজে আপনার লেখাগুলো হুবহু এভাবে এনক্রিপ্টেড অক্ষরে জমা থাকে—প্লেইনটেক্সটে নয়:',
    showCipherBtn: 'এনক্রিপ্টেড ডেটা দেখুন',
    hideCipherBtn: 'লুকান',
    exportBackupBtn: 'এনক্রিপ্টেড ব্যাকআপ ডাউনলোড',
    wipeAllBtn: 'সব তথ্য স্থায়ীভাবে মুছুন',
    confirmWipeBtn: 'হ্যাঁ, সব মুছে ফেলুন',
    cancelBtn: 'বাতিল',
    lockedTitle: 'নিরালা ভল্ট লক করা আছে',
    lockedSubtitle: 'আপনার এনক্রিপ্টেড কথোপকথন ও মনের ডায়েরি খুলতে আপনার পাসওয়ার্ড দিন।',
    unlockPlaceholder: 'আপনার পাসওয়ার্ড বা পিন লিখুন',
    unlockBtn: 'ভল্ট খুলুন',
    unlockError: 'পাসওয়ার্ডটি সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।',
    forgotWipeBtn: 'পাসওয়ার্ড ভুলে গেলে সব মুছে নতুন করে শুরু করুন',
    voiceCommandsTitle: 'ভয়েস কমান্ড গাইড',
    voiceCommandsList: [
      '"শ্বাস-প্রশ্বাস শুরু করো" বা "Start breathing" — প্রশান্তি অনুশীলন খুলবে',
      '"ভল্ট লক করো" বা "Lock vault" — সাথে সাথে চ্যাট লক করবে',
      '"অফলাইন মোড" বা "Offline mode" — অফলাইন অভয়াশ্রম চালু করবে',
      '"আলাপ মুছুন" বা "Clear chat" — কথোপকথন পরিষ্কার করবে',
    ],
    speechLangLabel: 'ভয়েস ভাষা',
    offlineBadgeText: 'অফলাইন',
    offlineGreeting: 'আপনি এখন অফলাইন অভয়াশ্রমে আছেন। ইন্টারনেট ছাড়াই আপনার সাথে কথা বলতে ও সাহায্য করতে আমি এখানে আছি।',
    moodNames: {
      anxious: 'উদ্বিগ্ন',
      sad: 'মন খারাপ',
      overwhelmed: 'চাপে দিশেহারা',
      lonely: 'একাকীত্ব',
      frustrated: 'বিরক্ত বা হতাশ',
      tired: 'ক্লান্ত',
      hopeful: 'আশাবাদী',
      calm: 'শান্ত',
      neutral: 'স্বাভাবিক',
    },
  },
  en: {
    brand: 'Nirala',
    navChat: 'Sanctuary',
    navBreathe: 'Breathe',
    navVault: 'Privacy Vault',
    lockVault: 'Lock Vault',
    heroTitle: 'Speak freely. Your heart is safe here.',
    heroSubtitle:
      'No judgment, no rush. Share whatever weighs on your mind in any language—by typing or speaking. Everything stays encrypted strictly on your device.',
    privacyNote: 'End-to-end encrypted locally on your device',
    offlineModeOn: 'Offline Sanctuary Active',
    onlineModeOn: 'Online Empathy Mode',
    toggleOfflineLabel: 'Offline Mode',
    voiceReplyOn: 'Voice Reply On',
    voiceReplyOff: 'Voice Reply Off',
    ambientSoundOn: 'Soft Rain Sound On',
    ambientSoundOff: 'Ambient Sound',
    listeningText: 'Listening gently... speak freely',
    transcribingText: 'Understanding your voice...',
    thinkingText: 'Listening deeply and gathering thoughts...',
    inputPlaceholder: 'Share what is on your mind in any language, or tap the mic...',
    sendLabel: 'Send',
    micLabel: 'Voice command / Speak',
    stopMicLabel: 'Stop listening',
    voiceHint: 'Voice commands: "Start breathing", "Lock vault", "Offline mode"',
    quickPromptsTitle: 'Gentle ways to begin',
    quickPrompts: [
      'My heart feels heavy today and I just need someone patient to listen.',
      'I keep worrying about everything and cannot calm my thoughts.',
      'আজ মনটা খুব খারাপ লাগছে, একটু কথা বলতে চাই।',
      'I feel completely exhausted and overwhelmed right now.',
    ],
    currentMoodHeading: 'Emotional Resonance',
    noMoodYet: 'As you share, mood-aware care and gentle guidance will appear here.',
    startExerciseBtn: 'Open Breathing Studio',
    newReflectionBtn: 'Inspect Privacy Vault',
    clearChatBtn: 'Clear Session',
    confirmClearText: 'Confirm clear?',
    installAppBtn: 'Install App',
    breatheTitle: 'Guided Breathing & Sensory Grounding',
    breatheSubtitle: 'Slow down your nervous system and return to the present moment. Works 100% offline anytime.',
    breathe478: '4-7-8 Calming Breath',
    breathe478Desc: 'Deep parasympathetic rhythm for anxiety and sleepless nights',
    breatheBox: 'Box Breathing (4-4-4-4)',
    breatheBoxDesc: 'Balanced rhythm to steady overwhelm and racing thoughts',
    groundingTitle: '5-4-3-2-1 Grounding Walk',
    groundingDesc: 'Anchor your mind gently through your five senses',
    inhale: 'Breathe In',
    hold: 'Hold Gently',
    exhale: 'Breathe Out',
    restPhase: 'Soft Pause',
    startSession: 'Begin',
    pauseSession: 'Pause',
    resetSession: 'Reset',
    cycleCount: 'Completed cycles',
    groundingSteps: [
      { count: '5', sense: 'Sight', prompt: 'Notice 5 quiet, comforting details around you right now.' },
      { count: '4', sense: 'Touch', prompt: 'Feel 4 textures near you—your clothing, chair, or cool air.' },
      { count: '3', sense: 'Sound', prompt: 'Listen for 3 soft sounds in the distance or nearby.' },
      { count: '2', sense: 'Scent', prompt: 'Notice 2 subtle scents or simply the freshness of your breath.' },
      { count: '1', sense: 'Kindness', prompt: 'Offer yourself 1 gentle, forgiving sentence.' },
    ],
    groundingDone: 'Well done. You have gently anchored yourself in the present.',
    vaultTitle: 'Privacy & Local Encryption Vault',
    vaultSubtitle: 'Every message and mood record stays exclusively in your browser encrypted with AES-256-GCM. Zero cloud logs.',
    encryptionStatus: 'Protection Status',
    encryptionModeDevice: 'Active · Device-bound AES-256-GCM Encryption',
    encryptionModePassphrase: 'Active · Personal Passphrase Lock (PBKDF2 + AES-256-GCM)',
    serverStorageLabel: 'Server Persistence',
    serverStorageValue: '0 bytes (zero cloud storage or chat logs)',
    setPassphraseTitle: 'Set Personal Passcode / Passphrase Lock',
    setPassphraseDesc: 'Adding a passphrase ensures no one else using this device can unlock your private reflections.',
    passphrasePlaceholder: 'Enter new passphrase or PIN (min 4 chars)',
    confirmPassphrasePlaceholder: 'Confirm passphrase',
    enablePassLockBtn: 'Enable Passphrase Lock',
    removePassLockBtn: 'Remove Passphrase & Use Device Key',
    passphraseMismatch: 'Passphrases do not match.',
    passphraseTooShort: 'Please enter at least 4 characters.',
    passphraseSaved: 'Vault encrypted with your personal passphrase.',
    cipherPreviewTitle: 'Live Encryption Verification (Local Storage)',
    cipherPreviewDesc: 'Below is the actual encrypted AES-GCM ciphertext stored on your device—zero readable text exists at rest:',
    showCipherBtn: 'Inspect Ciphertext',
    hideCipherBtn: 'Hide Ciphertext',
    exportBackupBtn: 'Export Encrypted Backup',
    wipeAllBtn: 'Erase All Local Data',
    confirmWipeBtn: 'Yes, Erase Permanently',
    cancelBtn: 'Cancel',
    lockedTitle: 'Nirala Vault is Locked',
    lockedSubtitle: 'Enter your personal passphrase to decrypt your sanctuary locally.',
    unlockPlaceholder: 'Enter passphrase or PIN',
    unlockBtn: 'Unlock Sanctuary',
    unlockError: 'Incorrect passphrase. Please try again.',
    forgotWipeBtn: 'Forgot passphrase? Erase vault and start fresh',
    voiceCommandsTitle: 'Supported Voice Commands',
    voiceCommandsList: [
      '"Start breathing" or "শ্বাস-প্রশ্বাস শুরু করো" — opens Guided Breathing',
      '"Lock vault" or "ভল্ট লক করো" — immediately locks your sanctuary',
      '"Offline mode" or "অফলাইন মোড" — switches to air-gapped offline mode',
      '"Clear chat" or "আলাপ মুছুন" — clears your current session',
    ],
    speechLangLabel: 'Voice Language',
    offlineBadgeText: 'Offline',
    offlineGreeting: 'You are in Offline Sanctuary Mode. I am right here with you—no internet required.',
    moodNames: {
      anxious: 'Anxious',
      sad: 'Heavy-hearted',
      overwhelmed: 'Overwhelmed',
      lonely: 'Lonely',
      frustrated: 'Frustrated',
      tired: 'Exhausted',
      hopeful: 'Hopeful',
      calm: 'Calm',
      neutral: 'Steady',
    },
  },
};
