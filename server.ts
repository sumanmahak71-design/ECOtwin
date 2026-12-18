import 'dotenv/config';
import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '8mb' }));

const geminiApiKey = process.env.GEMINI_API_KEY;
const ai =
  geminiApiKey && geminiApiKey !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({
        apiKey: geminiApiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(ai),
  });
});

function withTimeout<T>(promise: Promise<T>, ms = 10000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Gemini request timed out')), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

app.post('/api/ai/chat', async (req, res) => {
  const { message, userContext, language } = req.body ?? {};
  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }

  if (!ai) {
    res.json({
      mode: 'fallback',
      configured: false,
    });
    return;
  }

  try {
    const langInstruction =
      language === 'hi'
        ? 'Respond in natural, clear Hindi (Devanagari script) unless the user writes purely in English.'
        : 'Respond in clear, concise, helpful English.';

    const systemInstruction = `You are ECOTWIN AI, the sustainability assistant for ECOTWIN – The Community Carbon Dividend.
${langInstruction}
You help users understand their carbon footprint, carbon credits, two-user verification workflow, Green Reward Hub, EcoQuiz Arena, Eco Streaks, Community tasks, Challenges, Leaderboards, Green Membership plans, and Profile settings.
If the user asks to open, view, or navigate to a specific section, set navigateTo to the matching section ID:
- "overview" (dashboard, home, summary)
- "footprint" (carbon calculator, electricity bill analyzer, submit activity, verification requests)
- "rewards" (Green Reward Hub, redeem points, vouchers, headphones, earbuds, stationery, movie tickets)
- "quiz" (EcoQuiz Arena, environmental quiz, weekly/monthly/yearly contest)
- "streaks" (Eco Streaks, daily streak, calendar, milestone badges)
- "community" (Community, teams, community tasks, chat, announcements)
- "challenges" (Challenges, plastic-free week, cycling challenge)
- "leaderboard" (Leaderboard, rankings, top users/communities)
- "membership" (Green Membership, Free, Green Plus, Green Premium plans)
- "profile" (Profile, Settings, switch account, language, dark/light mode, notifications)
Otherwise set navigateTo to null.
User context: ${JSON.stringify(userContext ?? {})}`;

    const interaction = await withTimeout(
      ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: message,
        system_instruction: systemInstruction,
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string', description: 'Helpful concise answer for the user.' },
              navigateTo: {
                type: 'string',
                description:
                  'Target section ID (overview, footprint, rewards, quiz, streaks, community, challenges, leaderboard, membership, profile) or empty string if no navigation requested.',
              },
            },
            required: ['reply', 'navigateTo'],
          },
        },
      }),
      10000,
    );

    const rawText = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(rawText) as { reply?: string; navigateTo?: string };
    const validTargets = new Set([
      'overview',
      'footprint',
      'rewards',
      'quiz',
      'streaks',
      'community',
      'challenges',
      'leaderboard',
      'membership',
      'profile',
    ]);
    const target = parsed.navigateTo && validTargets.has(parsed.navigateTo) ? parsed.navigateTo : null;

    res.json({
      mode: 'gemini',
      configured: true,
      reply: parsed.reply || 'I can help you explore ECOTWIN.',
      navigateTo: target,
    });
  } catch (err) {
    const messageText = err instanceof Error ? err.message : 'Gemini request failed.';
    res.status(502).json({
      mode: 'error',
      configured: true,
      error: messageText,
    });
  }
});

app.post('/api/ai/analyze-bill', async (req, res) => {
  const { fileName, mimeType, base64Data, monthlyUnitsHint } = req.body ?? {};
  if (!ai || !base64Data || typeof base64Data !== 'string') {
    res.json({
      mode: 'fallback',
      configured: Boolean(ai),
    });
    return;
  }

  try {
    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const isPdf = mimeType === 'application/pdf';
    const contentBlock = isPdf
      ? { type: 'document' as const, mime_type: 'application/pdf', data: cleanBase64 }
      : { type: 'image' as const, mime_type: mimeType || 'image/jpeg', data: cleanBase64 };

    const interaction = await withTimeout(
      ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: [
          contentBlock,
          {
            type: 'text',
            text: `Analyze this electricity bill (${fileName || 'uploaded bill'}). Estimate monthly kWh consumed, CO2 emissions (kg CO2e using 0.82 kg CO2/kWh grid factor), billing period, utility provider, and 3 actionable conservation tips. Fallback hint if unreadable: ${monthlyUnitsHint || 260} kWh.`,
          },
        ],
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              kwh: { type: 'number' },
              co2Kg: { type: 'number' },
              billingMonth: { type: 'string' },
              providerName: { type: 'string' },
              summary: { type: 'string' },
              recommendations: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['kwh', 'co2Kg', 'billingMonth', 'providerName', 'summary', 'recommendations'],
          },
        },
      }),
      12000,
    );

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({
      mode: 'gemini',
      configured: true,
      analysis: parsed,
    });
  } catch (err) {
    const messageText = err instanceof Error ? err.message : 'Bill analysis failed.';
    res.status(502).json({
      mode: 'error',
      configured: true,
      error: messageText,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve('dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ECOTWIN server listening on http://localhost:${PORT}`);
  });
}

startServer();
