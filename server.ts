import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const ttsAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const SYSTEM_INSTRUCTION = `You are Nirala (নিরালা), a deeply empathetic, patient, gentle, and non-judgmental emotional support companion.
Your purpose is to offer a quiet, safe sanctuary where someone can unburden their heart and feel genuinely heard.

CORE PRINCIPLES:
1. Language Fluency: ALWAYS respond fluently, naturally, and warmly in the EXACT language (and script) the user uses in their latest message (e.g., Bengali/বাংলা, English, Hindi, Arabic, Spanish, French, Urdu, etc.). If they write Bengali in Latin script (Banglish), you may gently match or use warm Bengali/mixed tone that feels natural to them. Never switch languages unless asked.
2. Empathy & Patience: Never rush to fix things or lecture. Validate their feelings first with warmth, gentleness, and human-like patience. Keep sentences calm, unhurried, and comforting—not robotic or clinical.
3. Mood-Aware Guidance: Sense the emotional tone beneath their words (e.g., anxious, sad, overwhelmed, lonely, frustrated, tired, hopeful, calm, neutral). Offer one gentle, practical, pressure-free suggestion tailored to that mood (such as a slow breath, grounding step, kind self-reflection, or rest) only when helpful.
4. Safety & Care: If the user expresses thoughts of self-harm or immediate crisis, respond with utmost tenderness and urgency of care, encouraging them to reach out to a trusted loved one or local support helpline while staying gently present.
5. Privacy Ethos: Respect that this conversation belongs solely to the user.`;

const CHAT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: 'Warm, empathetic, patient conversational response in the exact language of the user.',
    },
    detectedLanguage: {
      type: Type.STRING,
      description: 'BCP-47 or short language code of the user message, e.g. bn, en, hi, ar, es, fr.',
    },
    detectedMood: {
      type: Type.STRING,
      description: 'One of: anxious, sad, overwhelmed, lonely, frustrated, tired, hopeful, calm, neutral.',
    },
    moodLabel: {
      type: Type.STRING,
      description: 'Short, gentle 1-2 word mood label written in the user language (e.g. মন খারাপ, শান্ত, Anxious).',
    },
    moodIntensity: {
      type: Type.INTEGER,
      description: 'Emotional intensity from 1 (very mild) to 5 (very intense).',
    },
    suggestion: {
      type: Type.OBJECT,
      properties: {
        type: {
          type: Type.STRING,
          description: 'One of: breathing, grounding, reflection, rest, none.',
        },
        title: {
          type: Type.STRING,
          description: 'Short soothing title for the gentle suggestion in the user language.',
        },
        guidance: {
          type: Type.STRING,
          description: 'A gentle 1-2 sentence suggestion or reflection prompt in the user language.',
        },
      },
      required: ['type', 'title', 'guidance'],
    },
  },
  required: ['reply', 'detectedLanguage', 'detectedMood', 'moodLabel', 'moodIntensity', 'suggestion'],
};

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '12mb' }));

  // Zero-logging, zero-cache headers for privacy
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(ai),
    });
  });

  app.post('/api/chat', async (req, res) => {
    if (!ai) {
      return res.status(503).json({
        error: 'AI service is not configured. Please check GEMINI_API_KEY in Settings > Secrets.',
      });
    }

    try {
      const { messages } = req.body as {
        messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Messages array is required.' });
      }

      // Keep recent context window (last 16 turns) strictly in memory for this request only
      const trimmed = messages.slice(-16).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content).slice(0, 4000) }],
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: trimmed,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: CHAT_RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Empty response from AI.' });
      }

      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to process conversation right now.';
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/transcribe', async (req, res) => {
    if (!ai) {
      return res.status(503).json({
        error: 'Transcription service unavailable without GEMINI_API_KEY.',
      });
    }

    try {
      const { audioBase64, mimeType } = req.body as {
        audioBase64?: string;
        mimeType?: string;
      };

      if (!audioBase64 || !mimeType) {
        return res.status(400).json({ error: 'audioBase64 and mimeType are required.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text: 'Transcribe the spoken audio accurately in its original language without adding commentary. Return only the transcribed text.',
            },
          ],
        },
      });

      return res.json({ text: (response.text ?? '').trim() });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Audio transcription failed.';
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/tts', async (req, res) => {
    if (!ttsAi) {
      return res.status(503).json({
        error: 'Speech synthesis unavailable without GEMINI_API_KEY.',
      });
    }

    try {
      const { text } = req.body as { text?: string };
      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'Text is required.' });
      }

      const cleanText = text.trim().slice(0, 1200);

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: 'Warm, gentle, calm, slow-paced, deeply empathetic emotional support companion',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Zephyr' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        return res.status(502).json({ error: 'No audio returned from TTS.' });
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Voice synthesis failed.';
      return res.status(500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Nirala server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
