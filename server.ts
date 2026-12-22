import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// Shared module-scope server clients with required User-Agent header.
const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Audio transcription and TTS require v1beta.
const audioAi = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Free-tier model routing (paid-only models are intentionally gated with HTTP 402
// since paid API key setup was declined).
const FREE_TEXT_AND_VISION_MODEL = 'gemini-helium';
const FREE_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const FREE_TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';

const ALLOWED_MEDIA_MIME_PREFIXES = ['image/', 'video/', 'audio/', 'application/pdf'];

const parseDataUri = (
  dataUri: string,
  fallbackMime: string
): { mimeType: string; data: string } | null => {
  if (!dataUri || typeof dataUri !== 'string') return null;
  const match = dataUri.match(/^data:([^;]+);base64,(.+)$/s);
  if (match && match[1] && match[2]) {
    const mimeType = match[1].toLowerCase().trim();
    if (!ALLOWED_MEDIA_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix))) {
      return null;
    }
    return { mimeType, data: match[2].trim() };
  }
  const cleanData = dataUri.trim();
  if (!cleanData) return null;
  return { mimeType: fallbackMime, data: cleanData };
};

const getErrorStatus = (err: any): number => {
  const raw = Number(err?.status || err?.code || err?.response?.status);
  if (raw >= 400 && raw < 600) return raw;
  const msg = String(err?.message || '').toLowerCase();
  if (msg.includes('permission_denied') || msg.includes('permission denied') || msg.includes('403')) return 403;
  if (msg.includes('resource_exhausted') || msg.includes('quota') || msg.includes('429')) return 429;
  if (msg.includes('not_found') || msg.includes('404')) return 404;
  if (msg.includes('api_key_invalid') || msg.includes('invalid argument') || msg.includes('400')) return 400;
  return 500;
};

const formatServerError = (err: any, context: string): string => {
  const details = err?.message || String(err);
  const lower = details.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('permission denied')) {
    return `Gemini API Key Error or Permission Denied (${context}). Please check your API key in Settings > Secrets. Details: ${details}`;
  }
  if (lower.includes('resource_exhausted') || lower.includes('quota') || lower.includes('rate limit')) {
    return `Gemini API Quota Exceeded (${context}). Please wait and try again, or select a billing-enabled API key in Settings > Secrets. Details: ${details}`;
  }
  return `Gemini API Error (${context}): ${details}`;
};

const ensureApiKey = (res: express.Response): boolean => {
  if (!GEMINI_API_KEY) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.',
    });
    return false;
  }
  return true;
};

const app = express();
app.use(express.json({ limit: '35mb' }));

// Live model routing summary (no secrets exposed).
app.get('/api/models', (_req, res) => {
  res.json({
    active: {
      textAndMultimodal: FREE_TEXT_AND_VISION_MODEL,
      videoUnderstanding: FREE_TEXT_AND_VISION_MODEL,
      speechTts: FREE_TTS_MODEL,
      audioTranscription: FREE_TRANSCRIBE_MODEL,
    },
    paidKeyRequired: {
      deepVideoReasoning: 'gemini-4-neon',
      imageGeneration: 'gemini-3.1-flash-lite-image',
      highQualityImageGeneration: 'gemini-nano-banana-3',
      videoGeneration: 'gemini-omni-1.2-flash',
      musicGeneration: 'lyria-4',
    },
  });
});

// Unified text + multimodal (image / video / audio / PDF) generation on gemini-helium.
app.post('/api/gemini/text', async (req, res) => {
  if (!ensureApiKey(res)) return;

  try {
    const {
      promptText,
      systemInstruction,
      imageBase64,
      mediaBase64,
      mediaType,
      targetMimeType,
    } = req.body ?? {};

    if (!promptText || typeof promptText !== 'string' || !promptText.trim()) {
      res.status(400).json({ error: 'promptText is required.' });
      return;
    }

    const inputParts: any[] = [];

    if (imageBase64 && typeof imageBase64 === 'string') {
      const parsed = parseDataUri(imageBase64, 'image/jpeg');
      if (parsed) {
        inputParts.push({
          type: 'image',
          mime_type: parsed.mimeType,
          data: parsed.data,
        });
      }
    }

    if (mediaBase64 && typeof mediaBase64 === 'string') {
      const requestedType =
        mediaType === 'video' || mediaType === 'audio' || mediaType === 'document'
          ? mediaType
          : 'image';
      const fallbackMime =
        requestedType === 'video'
          ? 'video/mp4'
          : requestedType === 'audio'
          ? 'audio/mp3'
          : requestedType === 'document'
          ? 'application/pdf'
          : 'image/jpeg';
      const parsed = parseDataUri(mediaBase64, fallbackMime);
      if (parsed) {
        inputParts.push({
          type: requestedType,
          mime_type: parsed.mimeType,
          data: parsed.data,
        });
      }
    }

    const interactionInput =
      inputParts.length > 0
        ? [...inputParts, { type: 'text', text: promptText }]
        : promptText;

    const params: any = {
      model: FREE_TEXT_AND_VISION_MODEL,
      input: interactionInput,
      store: false,
    };

    if (systemInstruction && typeof systemInstruction === 'string' && systemInstruction.trim()) {
      params.system_instruction = systemInstruction;
    }

    if (targetMimeType === 'application/json') {
      params.response_format = {
        type: 'text',
        mime_type: 'application/json',
      };
    }

    const interaction = await ai.interactions.create(params);
    const text = interaction.output_text;

    if (typeof text !== 'string' || !text.trim()) {
      res.status(502).json({
        error: 'Gemini returned an empty response. Please try adjusting your prompt.',
      });
      return;
    }

    res.json({ text, model: FREE_TEXT_AND_VISION_MODEL });
  } catch (err) {
    console.error('Error in /api/gemini/text:', err);
    res.status(getErrorStatus(err)).json({
      error: formatServerError(err, `generating content with ${FREE_TEXT_AND_VISION_MODEL}`),
    });
  }
});

const FREE_MULTI_SPEAKER_TTS_MODEL = 'gemini-3.8-flash-tts';

// Real speech / voiceover synthesis (single-speaker via gemini-3.8-flash-lite-tts,
// multi-speaker dialogue via gemini-3.8-flash-tts; returns WAV).
app.post('/api/gemini/tts', async (req, res) => {
  if (!ensureApiKey(res)) return;

  try {
    const {
      text,
      voice = 'Kore',
      secondaryVoice = 'Puck',
      mode = 'single',
      style,
      language = 'en-US',
    } = req.body ?? {};

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'text is required for speech synthesis.' });
      return;
    }

    const trimmedText = text.trim().slice(0, 4500);
    const allowedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];
    const safeVoice = allowedVoices.includes(voice) ? voice : 'Kore';
    const safeSecondaryVoice = allowedVoices.includes(secondaryVoice) ? secondaryVoice : 'Puck';
    const safeLanguage = typeof language === 'string' && language.trim() ? language.trim() : 'en-US';
    const safeStyle = typeof style === 'string' && style.trim() ? style.trim().slice(0, 160) : undefined;

    let interaction: any;
    let modelUsed = FREE_TTS_MODEL;

    if (mode === 'dialogue') {
      // Parse "Speaker: line" dialogue format into up to 2 speakers for gemini-3.8-flash-tts.
      const lines = trimmedText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      const speakerRegex = /^([A-Za-z][A-Za-z0-9 _-]{0,24}):\s*(.+)$/;
      const detectedSpeakers: string[] = [];
      const inputBlocks: any[] = [];

      for (const line of lines) {
        const match = line.match(speakerRegex);
        if (match) {
          const speakerName = match[1].trim();
          const spoken = match[2].trim();
          if (!detectedSpeakers.includes(speakerName)) {
            if (detectedSpeakers.length < 2) {
              detectedSpeakers.push(speakerName);
            }
          }
          const assignedSpeaker =
            detectedSpeakers.includes(speakerName)
              ? speakerName
              : detectedSpeakers[detectedSpeakers.length - 1] || 'Host';
          inputBlocks.push({
            type: 'text',
            text: `${assignedSpeaker}: ${spoken}`,
            annotations: [
              {
                type: 'speech_metadata',
                speaker: assignedSpeaker,
                ...(safeStyle ? { style: safeStyle } : {}),
              },
            ],
          });
        } else {
          const fallbackSpeaker = detectedSpeakers[0] || 'Host';
          if (!detectedSpeakers.includes(fallbackSpeaker)) {
            detectedSpeakers.push(fallbackSpeaker);
          }
          inputBlocks.push({
            type: 'text',
            text: `${fallbackSpeaker}: ${line}`,
            annotations: [
              {
                type: 'speech_metadata',
                speaker: fallbackSpeaker,
                ...(safeStyle ? { style: safeStyle } : {}),
              },
            ],
          });
        }
      }

      if (detectedSpeakers.length >= 2 && inputBlocks.length > 0) {
        modelUsed = FREE_MULTI_SPEAKER_TTS_MODEL;
        interaction = await audioAi.interactions.create({
          model: FREE_MULTI_SPEAKER_TTS_MODEL,
          input: inputBlocks.slice(0, 40),
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: {
              speakers: [
                { speaker: detectedSpeakers[0], voice: safeVoice },
                { speaker: detectedSpeakers[1], voice: safeSecondaryVoice },
              ],
            },
          },
          store: false,
        });
      }
    }

    if (!interaction) {
      const inputBlock: any = {
        type: 'text',
        text: trimmedText,
      };
      if (safeStyle) {
        inputBlock.annotations = [
          {
            type: 'speech_metadata',
            style: safeStyle,
          },
        ];
      }

      interaction = await audioAi.interactions.create({
        model: FREE_TTS_MODEL,
        input: [inputBlock],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: safeLanguage,
              voice: safeVoice,
            },
          ],
        },
        store: false,
      });
    }

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({
        error: `No audio returned from ${modelUsed}.`,
      });
      return;
    }

    const wavBuffer = Buffer.from(audio.data, 'base64');
    res.setHeader('Content-Type', audio.mime_type || 'audio/wav');
    res.setHeader('Content-Length', wavBuffer.length.toString());
    res.setHeader('X-Model-Used', modelUsed);
    res.send(wavBuffer);
  } catch (err) {
    console.error('Error in /api/gemini/tts:', err);
    res.status(getErrorStatus(err)).json({
      error: formatServerError(err, 'synthesizing voiceover audio'),
    });
  }
});

// Real audio transcription via gemini-3.5-transcribe.
app.post('/api/gemini/transcribe', async (req, res) => {
  if (!ensureApiKey(res)) return;

  try {
    const { audioBase64, prompt = 'Transcribe this audio.' } = req.body ?? {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'audioBase64 is required.' });
      return;
    }

    const parsed = parseDataUri(audioBase64, 'audio/mp3');
    if (!parsed || !parsed.mimeType.startsWith('audio/')) {
      res.status(400).json({ error: 'Invalid audio data or unsupported MIME type.' });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: FREE_TRANSCRIBE_MODEL,
      input: [
        { type: 'audio', data: parsed.data, mime_type: parsed.mimeType },
        { type: 'text', text: typeof prompt === 'string' && prompt.trim() ? prompt : 'Transcribe this audio.' },
      ],
      store: false,
    });

    res.json({
      text: interaction.output_text ?? '',
      model: FREE_TRANSCRIBE_MODEL,
    });
  } catch (err) {
    console.error('Error in /api/gemini/transcribe:', err);
    res.status(getErrorStatus(err)).json({
      error: formatServerError(err, `transcribing audio with ${FREE_TRANSCRIBE_MODEL}`),
    });
  }
});

// Paid-only model gates: clearly communicate why generation is paused without faking output.
app.post('/api/gemini/image', (_req, res) => {
  res.status(402).json({
    error:
      'AI image generation (gemini-3.1-flash-lite-image / gemini-nano-banana-3) requires a billing-enabled Gemini API key in Settings > Secrets. Text, multimodal video understanding, and voiceover audio tools remain active on the free setup.',
    modelRequired: 'gemini-3.1-flash-lite-image',
  });
});

app.post('/api/gemini/video', (_req, res) => {
  res.status(402).json({
    error:
      'AI video generation (gemini-omni-1.2-flash / Veo) requires a billing-enabled Gemini API key in Settings > Secrets. Storyboard planning and video understanding via gemini-helium remain active on the free setup.',
    modelRequired: 'gemini-omni-1.2-flash',
  });
});

app.post('/api/gemini/music', (_req, res) => {
  res.status(402).json({
    error:
      'AI music generation (lyria-4) requires a billing-enabled Gemini API key in Settings > Secrets. Song lyrics, arrangement planning, and Gemini TTS voiceover remain active on the free setup.',
    modelRequired: 'lyria-4',
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VidMind AI Studio server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
