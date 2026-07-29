require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '20mb' }));

const fs = require('fs');
const path = require('path');

// Function to get the latest API key dynamically from .env
function getApiKey() {
  try {
    const envPath = path.join(__dirname, '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      const match = content.match(/OPENROUTER_API_KEY\s*=\s*([^\r\n]+)/);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
  } catch (e) {
    console.error('Error reading API key from .env file:', e.message);
  }
  return process.env.OPENROUTER_API_KEY;
}

// Free vision-capable models on OpenRouter (tries in order until one works)
const VISION_MODELS = [
  'openrouter/free',
  'meta-llama/llama-3.2-11b-vision-instruct:free',
  'qwen/qwen2-vl-7b-instruct:free',
];

// Free chat models (no vision needed)
const CHAT_MODELS = [
  'openrouter/free',
  'meta-llama/llama-3.1-8b-instruct:free',
  'mistralai/mistral-7b-instruct:free',
];

// ─── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const apiKey = getApiKey();
  res.json({
    ok: true,
    keyLoaded: !!apiKey,
    keyPreview: apiKey ? `${apiKey.slice(0, 12)}…` : 'MISSING'
  });
});

// ─── Try OpenRouter with fallback models ───────────────────────────────────────
async function callOpenRouter(model, messages) {
  const apiKey = getApiKey();
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'EverySkin'
    },
    body: JSON.stringify({ model, messages, max_tokens: 1400 })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || `HTTP ${response.status}: ${JSON.stringify(data)}`);
  }
  return data;
}

// ─── /api/analyze ─────────────────────────────────────────────────────────────
app.post('/api/analyze', async (req, res) => {
  const { imageBase64, mimeType } = req.body;

  const apiKey = getApiKey();
  if (!imageBase64) return res.status(400).json({ error: 'No image provided.' });
  if (!apiKey) return res.status(500).json({ error: 'Server API key not configured. Check server/.env' });

  const prompt = `You are an expert dermatologist analyzing a face photo. 
Analyze the visible skin traits carefully. Be encouraging, neutral, and non-shaming.
Make analysis fair across ALL skin tones.

Return ONLY this exact JSON (no markdown fences, no explanation):
{
  "overallScore": 72,
  "doctorNote": "2-3 friendly personal sentences about what you specifically see in this photo.",
  "metrics": {
    "hydration":    { "score": 65, "label": "Hydration",     "note": "One plain-English sentence." },
    "oilBalance":   { "score": 55, "label": "Oil Balance",   "note": "One plain-English sentence." },
    "toneEvenness": { "score": 80, "label": "Tone Evenness", "note": "One plain-English sentence." },
    "texture":      { "score": 70, "label": "Texture",       "note": "One plain-English sentence." },
    "redness":      { "score": 75, "label": "Redness",       "note": "One plain-English sentence." }
  },
  "routine": {
    "morning": [
      { "step": 1, "name": "Cleanse",       "storeBought": "A gentle non-foaming cleanser.",                              "atHome": "Rinse with cool water and a clean soft cloth." },
      { "step": 2, "name": "Moisturise",    "storeBought": "Lightweight gel moisturiser with hyaluronic acid.",           "atHome": "A thin layer of pure aloe vera gel." },
      { "step": 3, "name": "Sun protection","storeBought": "SPF 30+ sunscreen — non-negotiable, even indoors.",           "atHome": "Stay in shade 10am-3pm if no sunscreen available." }
    ],
    "night": [
      { "step": 1, "name": "Cleanse",       "storeBought": "Same gentle cleanser as morning.",                            "atHome": "Rinse with lukewarm water." },
      { "step": 2, "name": "Treat",         "storeBought": "Niacinamide serum (vitamin B3 — evens tone, reduces oil).",   "atHome": "Dab diluted honey on problem spots for 10 mins." },
      { "step": 3, "name": "Moisturise",    "storeBought": "A slightly richer night moisturiser.",                        "atHome": "A few drops of coconut or jojoba oil on damp skin." }
    ]
  },
  "chatSuggestions": [
    "Why is my oil level on the higher side?",
    "What does niacinamide actually do?",
    "What foods help with skin hydration?"
  ]
}`;

  const messages = [
    {
      role: 'user',
      content: [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } }
      ]
    }
  ];

  let lastError = null;
  for (const model of VISION_MODELS) {
    try {
      console.log(`[analyze] Trying model: ${model}`);
      const data = await callOpenRouter(model, messages);
      const raw = data.choices?.[0]?.message?.content || '';
      const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      console.log(`[analyze] ✅ Success with model: ${model}`);
      return res.json(parsed);
    } catch (err) {
      console.error(`[analyze] ❌ Model ${model} failed:`, err.message);
      lastError = err;
    }
  }

  // All models failed — return a hardcoded demo result so the UI still works
  console.warn('[analyze] All models failed. Returning demo result. Error:', lastError?.message);
  return res.json({
    overallScore: 68,
    doctorNote: `Note: AI analysis unavailable right now (${lastError?.message?.slice(0, 80)}). Here is a sample report to show you how the app works. Upload again when the API is ready!`,
    metrics: {
      hydration:    { score: 60, label: 'Hydration',     note: 'Your skin may need a little more water today.' },
      oilBalance:   { score: 65, label: 'Oil Balance',   note: 'Oil levels look fairly balanced.' },
      toneEvenness: { score: 75, label: 'Tone Evenness', note: 'Tone looks even across most areas.' },
      texture:      { score: 70, label: 'Texture',       note: 'Texture is smooth with minor roughness.' },
      redness:      { score: 72, label: 'Redness',       note: 'Low redness — your skin looks calm.' }
    },
    routine: {
      morning: [
        { step: 1, name: 'Cleanse',        storeBought: 'A gentle non-foaming cleanser.',          atHome: 'Rinse with cool water and a clean cloth.' },
        { step: 2, name: 'Moisturise',     storeBought: 'Lightweight gel with hyaluronic acid.',   atHome: 'Pure aloe vera gel.' },
        { step: 3, name: 'Sun protection', storeBought: 'SPF 30+ sunscreen.',                      atHome: 'Avoid direct sun 10am–3pm.' }
      ],
      night: [
        { step: 1, name: 'Cleanse',        storeBought: 'Same gentle cleanser.',                   atHome: 'Lukewarm water rinse.' },
        { step: 2, name: 'Treat',          storeBought: 'Niacinamide serum.',                      atHome: 'Raw honey on problem spots, 10 mins.' },
        { step: 3, name: 'Moisturise',     storeBought: 'Richer night moisturiser.',               atHome: 'A few drops of coconut oil.' }
      ]
    },
    chatSuggestions: ['How much water should I drink for my skin?', 'What is the best home remedy for oily skin?', 'How do I get a natural glow?']
  });
});

// ─── /api/chat ────────────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { messages, skinContext } = req.body;
  const apiKey = getApiKey();
  if (!apiKey) return res.json({ reply: 'Server API key not configured.' });

  const systemPrompt = `You are a friendly skincare advisor — not a doctor. 
Speak plainly. Never shame. Always give at least one free/at-home option.
User's skin context: ${JSON.stringify(skinContext || {})}.
Keep answers under 100 words. Simple language.`;

  const chatMessages = [
    { role: 'system', content: systemPrompt },
    ...(messages || [])
  ];

  for (const model of CHAT_MODELS) {
    try {
      console.log(`[chat] Trying model: ${model}`);
      const data = await callOpenRouter(model, chatMessages);
      const reply = data.choices?.[0]?.message?.content || 'Could not get a response. Try again!';
      console.log(`[chat] ✅ Success with: ${model}`);
      return res.json({ reply });
    } catch (err) {
      console.error(`[chat] ❌ ${model} failed:`, err.message);
    }
  }

  return res.json({ reply: "I'm having a bit of trouble connecting right now. Quick tip: drink more water today — it helps almost every skin type! 💧" });
});

// Serve static files from React frontend build
const staticPath = path.join(__dirname, '../dist');
if (fs.existsSync(staticPath)) {
  app.use(express.static(staticPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(staticPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  const apiKey = getApiKey();
  console.log('');
  console.log(`✅  EverySkin backend  →  http://localhost:${PORT}`);
  console.log(`🔑  API key loaded     →  ${apiKey ? 'YES (' + apiKey.slice(0, 12) + '…)' : '❌ NO — check server/.env!'}`);
  console.log(`🩺  Health check       →  http://localhost:${PORT}/api/health`);
  console.log('');
});
