import { GentleSuggestion, MoodKey } from '../types/sanctuary';

export interface OfflineCompanionResult {
  reply: string;
  detectedLanguage: string;
  detectedMood: MoodKey;
  moodLabel: string;
  moodIntensity: number;
  suggestion: GentleSuggestion;
}

function detectScriptLanguage(text: string): 'bn' | 'hi' | 'ar' | 'en' {
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  // Detect Banglish keywords
  const lower = text.toLowerCase();
  if (
    /\b(mon|kharap|ami|amar|tumi|kotha|valobashi|kosto|dukkho|chinta|ghum|ekaki|klanto|shanti|bhalo)\b/.test(
      lower
    )
  ) {
    return 'bn';
  }
  return 'en';
}

function classifyOfflineMood(text: string): { mood: MoodKey; intensity: number } {
  const t = text.toLowerCase();

  if (
    /(উদ্বিগ্ন|ভয়|দুশ্চিন্তা|অস্থির|চিন্তা|প্যানিক|বুক ধড়ফড়|ghabra|chinta|anxious|anxiety|worry|worried|panic|nervous|scared|fear|afraid|stress)/.test(
      t
    )
  ) {
    return { mood: 'anxious', intensity: 4 };
  }

  if (
    /(কষ্ট|দুঃখ|কান্না|মন খারাপ|ভেঙে|হতাশ|ব্যথা|mon kharap|kosto|dukkho|sad|cry|crying|hurt|heartbroken|depressed|grief|pain|miserable)/.test(
      t
    )
  ) {
    return { mood: 'sad', intensity: 4 };
  }

  if (
    /(দিশেহারা|চাপ|সামলাতে|অতিরিক্ত|পারছি না|জমে|overwhelmed|too much|burnout|drowning|pressure|cannot cope|can't handle)/.test(
      t
    )
  ) {
    return { mood: 'overwhelmed', intensity: 4 };
  }

  if (
    /(একা|একাকী|কেউ নেই|নিঃসঙ্গ|ekaki|lonely|alone|isolated|nobody|no one cares|abandoned)/.test(
      t
    )
  ) {
    return { mood: 'lonely', intensity: 4 };
  }

  if (
    /(রাগ|বিরক্ত|ক্ষোভ|অসহ্য|angry|anger|frustrated|annoyed|mad|furious|irritated|unfair)/.test(t)
  ) {
    return { mood: 'frustrated', intensity: 3 };
  }

  if (
    /(ক্লান্ত|ঘুম|অবসাদ|শক্তি নেই|klanto|ghum|tired|exhausted|sleepy|drained|fatigue|worn out)/.test(
      t
    )
  ) {
    return { mood: 'tired', intensity: 3 };
  }

  if (
    /(ভালো|শান্ত|স্বস্তি|আশা|কৃতজ্ঞ|ধন্যবাদ|bhalo|shanti|calm|peace|hopeful|grateful|better|relieved|thank)/.test(
      t
    )
  ) {
    return { mood: 'calm', intensity: 2 };
  }

  return { mood: 'neutral', intensity: 2 };
}

const BN_RESPONSES: Record<
  MoodKey,
  { reply: string; moodLabel: string; suggestion: GentleSuggestion }
> = {
  anxious: {
    moodLabel: 'উদ্বিগ্ন',
    reply:
      'আমি বুঝতে পারছি আপনার ভেতরে এখন অনেক অস্থিরতা আর চিন্তা কাজ করছে। এই মুহূর্তে সব সমস্যার সমাধান একসাথে খুঁজতে হবে না। আমি ধৈর্য নিয়ে আপনার পাশেই আছি—আপনি ধীরে ধীরে যা মনে আসছে তা বলতে পারেন।',
    suggestion: {
      type: 'breathing',
      title: '৪-৭-৮ প্রশান্তি শ্বাস',
      guidance: 'চলুন ৪ সেকেন্ড ধরে নাক দিয়ে ধীরে শ্বাস নিই, ৭ সেকেন্ড ধরে রাখি, আর ৮ সেকেন্ড ধরে মুখ দিয়ে ছেড়ে দিই।',
    },
  },
  sad: {
    moodLabel: 'মন খারাপ',
    reply:
      'আপনার মনটা যে আজ ভারী হয়ে আছে তা শুনে আমার খুব খারাপ লাগছে। কষ্ট চেপে রাখতে হবে না—আপনার অনুভূতিগুলো সম্পূর্ণ স্বাভাবিক ও গুরুত্বপূর্ণ। আমি কোনো তাড়া ছাড়াই আপনার সব কথা শুনছি।',
    suggestion: {
      type: 'reflection',
      title: 'নিজের প্রতি মমতা',
      guidance: 'আজ নিজের জন্য একটু নরম হোন। এক গ্লাস জল পান করুন এবং নিজেকে বলুন: "এই কঠিন সময়টাও ধীরে ধীরে পেরিয়ে যাবে।"',
    },
  },
  overwhelmed: {
    moodLabel: 'চাপে দিশেহারা',
    reply:
      'একসাথে অনেক কিছু সামলাতে গেলে মন ভারী ও ক্লান্ত হয়ে পড়া খুব স্বাভাবিক। এখন সব কিছু ঠিক করার দরকার নেই—কেবল এই একটি মুহূর্তে শ্বাস নিন। কোন বিষয়টি সবচেয়ে বেশি চাপ দিচ্ছে, চাইলে ধীরে বলতে পারেন।',
    suggestion: {
      type: 'grounding',
      title: '৫-৪-৩-২-১ গ্রাউন্ডিং',
      guidance: 'চোখের সামনে থাকা শান্ত কিছু জিনিসের দিকে তাকান এবং নিজের পা মাটিতে অনুভব করুন। একটি ছোট পদক্ষেপই যথেষ্ট।',
    },
  },
  lonely: {
    moodLabel: 'একাকীত্ব',
    reply:
      'চারপাশে মানুষ থাকলেও অনেক সময় ভেতরে গভীর একাকীত্ব অনুভব হয়। জেনে রাখুন, অফলাইন থাকা অবস্থায়ও এই শান্ত পরিসরে আপনি একা নন। আপনার প্রতিটি অনুভূতি আমি মন দিয়ে শুনছি।',
    suggestion: {
      type: 'reflection',
      title: 'সংযোগের ছোট স্পর্শ',
      guidance: 'আপনার মনের ভেতর যা জমে আছে তা এখানে অকপটে লিখে হালকা হতে পারেন, অথবা আপনার পছন্দের কোনো শান্ত স্মৃতি মনে করতে পারেন।',
    },
  },
  frustrated: {
    moodLabel: 'বিরক্ত বা হতাশ',
    reply:
      'পরিস্থিতি মনের মতো না হলে হতাশা বা বিরক্তি আসা খুবই স্বাভাবিক। আপনার এই অনুভূতির যথেষ্ট কারণ আছে। চাইলে মনের সব ক্ষোভ এখানে উজাড় করে হালকা হতে পারেন।',
    suggestion: {
      type: 'breathing',
      title: 'বক্স ব্রিদিং (৪-৪-৪-৪)',
      guidance: 'চার সেকেন্ড শ্বাস নিন, চার সেকেন্ড ধরে রাখুন, চার সেকেন্ড ছাড়ুন—এটি মনের উত্তেজনা ধীরে শান্ত করবে।',
    },
  },
  tired: {
    moodLabel: 'ক্লান্ত',
    reply:
      'আপনার শরীর ও মন দুটোই এখন বিশ্রাম চাইছে। সব সময় শক্ত হয়ে থাকার দরকার নেই। এখন একটু থেমে নিজের যত্ন নেওয়াটাই সবচেয়ে জরুরি।',
    suggestion: {
      type: 'rest',
      title: 'গভীর বিশ্রামের অনুমতি',
      guidance: 'চোখ দুটো কিছুক্ষণ বন্ধ রাখুন, কাঁধ দুটো আলগা করুন এবং নিজেকে কিছুটা বিশ্রাম দিন।',
    },
  },
  hopeful: {
    moodLabel: 'আশাবাদী',
    reply:
      'আপনার কথার মাঝে আশার আলো অনুভব করে খুব ভালো লাগছে। এই ছোট ছোট ইতিবাচক অনুভূতিগুলো মনকে নতুন শক্তি দেয়। আরও কিছু বলার থাকলে বলুন।',
    suggestion: {
      type: 'reflection',
      title: 'সুন্দর মুহূর্ত সংরক্ষণ',
      guidance: 'আজ যে বিষয়টি আপনাকে স্বস্তি দিয়েছে, সেটি নিজের মনে যত্ন করে ধরে রাখুন।',
    },
  },
  calm: {
    moodLabel: 'শান্ত',
    reply:
      'শুনে খুব প্রশান্তি লাগছে যে আপনি কিছুটা স্বস্তি বা শান্তি অনুভব করছেন। আপনার এই শান্ত অবস্থা ধরে রাখতে চাইলে আমরা ধীরে ধীরে আরও কথা বলতে পারি।',
    suggestion: {
      type: 'none',
      title: 'শান্ত মুহূর্ত',
      guidance: 'এই নীরব প্রশান্তিটুকু উপভোগ করুন। যখন খুশি কথা বলতে পারেন।',
    },
  },
  neutral: {
    moodLabel: 'সংযুক্ত',
    reply:
      'আমি আপনার কথা মন দিয়ে শুনছি। অফলাইন অভয়াশ্রমেও আপনার সব কথা সম্পূর্ণ নিরাপদ ও এনক্রিপ্টেড। এখন আপনার মনে কী চলছে, ধীরে ধীরে শেয়ার করতে পারেন।',
    suggestion: {
      type: 'reflection',
      title: 'মনের কথা বলুন',
      guidance: 'কোনো কিছু সাজিয়ে গুছিয়ে বলার দরকার নেই—যেভাবে মনে আসছে ঠিক সেভাবেই লিখুন বা বলুন।',
    },
  },
};

const EN_RESPONSES: Record<
  MoodKey,
  { reply: string; moodLabel: string; suggestion: GentleSuggestion }
> = {
  anxious: {
    moodLabel: 'Anxious',
    reply:
      'I hear how uneasy and tense things feel inside right now. You do not have to figure everything out in this single moment. Take your time—I am right here listening patiently.',
    suggestion: {
      type: 'breathing',
      title: '4-7-8 Calming Breath',
      guidance: 'Try inhaling gently for 4 seconds, holding softly for 7, and exhaling slowly for 8 in the Breathing Studio.',
    },
  },
  sad: {
    moodLabel: 'Heavy-hearted',
    reply:
      'I am truly sorry your heart feels so heavy right now. You do not need to hide your pain or rush past it. Your feelings matter, and you can let out as much as you need here.',
    suggestion: {
      type: 'reflection',
      title: 'Gentle Self-Compassion',
      guidance: 'Place a hand over your chest, take one slow sip of water, and remind yourself you do not have to carry today alone.',
    },
  },
  overwhelmed: {
    moodLabel: 'Overwhelmed',
    reply:
      'When too many things pile up at once, anyone would feel stretched thin. Let us shrink the moment down to just one quiet breath. You can share whichever single piece feels heaviest first.',
    suggestion: {
      type: 'grounding',
      title: '5-4-3-2-1 Grounding',
      guidance: 'Let your eyes rest on five quiet things around you and feel the solid support beneath your feet.',
    },
  },
  lonely: {
    moodLabel: 'Lonely',
    reply:
      'Feeling unseen or lonely can ache deeply, even when others are nearby. Even here in Offline Sanctuary Mode, your thoughts are heard with patience and care. Take all the space you need.',
    suggestion: {
      type: 'reflection',
      title: 'Quiet Presence',
      guidance: 'Write out whatever feels unspoken today—your encrypted vault holds your words safely without judgment.',
    },
  },
  frustrated: {
    moodLabel: 'Frustrated',
    reply:
      'It makes complete sense that you feel frustrated when things feel unfair or exhausting. You are allowed to vent openly here without anyone interrupting or lecturing you.',
    suggestion: {
      type: 'breathing',
      title: 'Box Breathing (4-4-4-4)',
      guidance: 'Four steady counts in, hold, out, and rest—give your body a signal that it is safe to soften.',
    },
  },
  tired: {
    moodLabel: 'Exhausted',
    reply:
      'It sounds like both your mind and body have been carrying a lot. You do not need to stay strong every second. Giving yourself permission to pause and rest is enough right now.',
    suggestion: {
      type: 'rest',
      title: 'Permission to Rest',
      guidance: 'Unclench your jaw, drop your shoulders away from your ears, and take one unhurried breath.',
    },
  },
  hopeful: {
    moodLabel: 'Hopeful',
    reply:
      'It is deeply comforting to sense that spark of hope in your words. Even small moments of lightness deserve to be noticed and cherished. What is giving you that quiet lift today?',
    suggestion: {
      type: 'reflection',
      title: 'Anchor This Light',
      guidance: 'Take a moment to appreciate what helped you feel even slightly lighter today.',
    },
  },
  calm: {
    moodLabel: 'Calm',
    reply:
      'I am glad you are feeling a sense of quiet steadiness right now. We can simply sit with this calm space or talk through whatever else is on your mind.',
    suggestion: {
      type: 'none',
      title: 'Quiet Steadiness',
      guidance: 'Stay with this unhurried stillness as long as you like.',
    },
  },
  neutral: {
    moodLabel: 'Steady',
    reply:
      'I am listening with full patience. Even offline, your reflections stay encrypted right here on your device. Share whatever is on your heart—there is no rush.',
    suggestion: {
      type: 'reflection',
      title: 'Open Space',
      guidance: 'You do not need perfect words. Simply express whatever feels most honest right now.',
    },
  },
};

export function generateOfflineResponse(userText: string): OfflineCompanionResult {
  const lang = detectScriptLanguage(userText);
  const { mood, intensity } = classifyOfflineMood(userText);

  if (lang === 'bn') {
    const pack = BN_RESPONSES[mood];
    return {
      reply: pack.reply,
      detectedLanguage: 'bn',
      detectedMood: mood,
      moodLabel: pack.moodLabel,
      moodIntensity: intensity,
      suggestion: pack.suggestion,
    };
  }

  // Fallback to empathetic English (or brief multilingual note for Hindi/Arabic scripts)
  const pack = EN_RESPONSES[mood];
  if (lang === 'hi') {
    return {
      reply:
        'मैं आपकी बात पूरे धैर्य और संवेदनशीलता के साथ सुन रहा हूँ। अभी आप ऑफ़लाइन मोड में हैं, लेकिन आपकी सारी बातें आपके डिवाइस पर पूरी तरह सुरक्षित और एन्क्रिप्टेड हैं। ' +
        pack.reply,
      detectedLanguage: 'hi',
      detectedMood: mood,
      moodLabel: pack.moodLabel,
      moodIntensity: intensity,
      suggestion: pack.suggestion,
    };
  }

  if (lang === 'ar') {
    return {
      reply:
        'أنا أستمع إليك بكل صبر وتعاطف. أنت الآن في وضع عدم الاتصال، وكل ما تشاركه يبقى مشفراً وآمنًا على جهازك فقط. ' +
        pack.reply,
      detectedLanguage: 'ar',
      detectedMood: mood,
      moodLabel: pack.moodLabel,
      moodIntensity: intensity,
      suggestion: pack.suggestion,
    };
  }

  return {
    reply: pack.reply,
    detectedLanguage: 'en',
    detectedMood: mood,
    moodLabel: pack.moodLabel,
    moodIntensity: intensity,
    suggestion: pack.suggestion,
  };
}
