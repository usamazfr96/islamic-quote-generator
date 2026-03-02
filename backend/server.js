import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Anthropic from "@anthropic-ai/sdk";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HISTORY_FILE = path.join(__dirname, "quote_history.json");
const MAX_HISTORY = 500;

const app = express();
app.use(cors());
app.use(express.json());

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const CATEGORIES = [
  "Patience (Sabr)",
  "Gratitude (Shukr)",
  "Trust in Allah (Tawakkul)",
  "Knowledge & Wisdom",
  "Kindness & Mercy",
  "Prayer & Worship",
  "Brotherhood & Unity",
  "Forgiveness",
  "Piety (Taqwa)",
  "Life & Hereafter",
  "Charity (Sadaqah)",
  "Character & Morality",
  "Hope & Optimism",
  "Family & Relationships",
  "Jihad of the Soul",
];

const SOURCES = [
  "Quran",
  "Hadith (Bukhari)",
  "Hadith (Muslim)",
  "Hadith (Tirmidhi)",
  "Hadith (Abu Dawud)",
  "Hadith (Ibn Majah)",
  "Sayings of Prophet Muhammad ﷺ",
  "Imam Ali (RA)",
  "Imam Shafi'i (RA)",
  "Imam Ahmad ibn Hanbal (RA)",
  "Ibn al-Qayyim",
  "Al-Ghazali",
  "Rumi",
  "Ibn Ataullah al-Iskandari",
];

// ── History helpers ────────────────────────────────────────────────────────
async function readHistory() {
  try {
    const data = await fs.readFile(HISTORY_FILE, "utf8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeHistory(history) {
  const trimmed = history.slice(-MAX_HISTORY);
  await fs.writeFile(HISTORY_FILE, JSON.stringify(trimmed, null, 2));
  return trimmed;
}

// ── GET /api/history ───────────────────────────────────────────────────────
app.get("/api/history", async (req, res) => {
  const history = await readHistory();
  res.json({ history });
});

// ── DELETE /api/history ────────────────────────────────────────────────────
app.delete("/api/history", async (req, res) => {
  await writeHistory([]);
  res.json({ success: true });
});

// ── POST /api/quote ────────────────────────────────────────────────────────
app.post("/api/quote", async (req, res) => {
  const { category } = req.body || {};
  const history = await readHistory();

  const cat =
    category || CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
  const source = SOURCES[Math.floor(Math.random() * SOURCES.length)];
  const recentTexts = history
    .slice(-40)
    .map((q) => q.arabic || q.translation)
    .join(" | ");
  const seed = Date.now() + Math.random();

  const prompt = `Generate a unique, authentic Islamic quote/Aqwal in the following JSON format ONLY (no markdown, no preamble, no code fences):
{
  "arabic": "Arabic text here (if applicable, else empty string)",
  "transliteration": "Roman transliteration (if Arabic, else empty string)",
  "translation": "English translation or original if in English",
  "source": "Exact source attribution",
  "category": "${cat}",
  "context": "1-2 sentences of spiritual context/explanation"
}

Requirements:
- Category focus: ${cat}
- Preferred source type: ${source}
- Must be DISTINCT from these recently shown quotes: [${recentTexts.slice(0, 400)}]
- The quote should be profound, uplifting, and spiritually meaningful
- If it's a Quranic verse, include Surah and Ayah number
- If it's a Hadith, include the narrator if known
- Uniqueness entropy seed: ${seed}
- Make it feel fresh and different every time`;

  try {
    const message = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = message.content
      .map((b) => b.text || "")
      .join("")
      .trim();
    const clean = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    parsed.id = Date.now();
    parsed.timestamp = new Date().toISOString();

    const newHistory = [...history, parsed];
    await writeHistory(newHistory);

    res.json({ quote: parsed, historyCount: newHistory.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate quote", detail: err.message });
  }
});

// ── GET /api/daily ─────────────────────────────────────────────────────────
// Returns today's first-generated quote (cached in history by date)
app.get("/api/daily", async (req, res) => {
  const today = new Date().toISOString().split("T")[0];
  const history = await readHistory();
  const todayQuote = history.findLast(
    (q) => q.timestamp && q.timestamp.startsWith(today)
  );
  res.json({ quote: todayQuote || null });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🕌  Islamic Quotes API running on http://localhost:${PORT}`);
  console.log(`   POST /api/quote   — generate a quote`);
  console.log(`   GET  /api/history — fetch history`);
  console.log(`   GET  /api/daily   — today's quote\n`);
});
