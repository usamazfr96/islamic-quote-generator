import { useState, useEffect, useCallback } from "react";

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

const arabicFont = "'Amiri', 'Scheherazade New', serif";

export default function App() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState("");
  const [animating, setAnimating] = useState(false);

  // Load history & daily quote on mount
  useEffect(() => {
    fetchHistory();
    fetchDailyQuote();
  }, []);

  async function fetchHistory() {
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      setHistory(data.history || []);
    } catch {
      setHistory([]);
    }
  }

  async function fetchDailyQuote() {
    try {
      const res = await fetch("/api/daily");
      const data = await res.json();
      if (data.quote) {
        setQuote(data.quote);
        setAnimating(true);
      }
    } catch {}
  }

  const generateQuote = useCallback(async (category = "") => {
    setLoading(true);
    setError("");
    setAnimating(false);

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: category || selectedCategory }),
      });

      if (!res.ok) throw new Error("Server error");

      const data = await res.json();
      setQuote(data.quote);
      setHistory((prev) => [...prev, data.quote]);
      setTimeout(() => setAnimating(true), 50);
    } catch (err) {
      setError("Could not generate quote. Is the backend running?");
      console.error(err);
    }

    setLoading(false);
  }, [selectedCategory]);

  async function clearHistory() {
    await fetch("/api/history", { method: "DELETE" });
    setHistory([]);
    setQuote(null);
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0a12 0%, #0d1117 40%, #080d10 100%)",
      fontFamily: "'Cinzel Decorative', 'Playfair Display', Georgia, serif",
      color: "#e8d5a3",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background gradient blobs */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `
          radial-gradient(circle at 20% 20%, rgba(212,175,55,0.04) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(139,90,43,0.06) 0%, transparent 50%),
          radial-gradient(circle at 50% 50%, rgba(212,175,55,0.02) 0%, transparent 70%)
        `,
      }} />

      {/* Islamic geometric SVG pattern */}
      <svg style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", opacity: 0.03, pointerEvents: "none", zIndex: 0 }}>
        <defs>
          <pattern id="islamic" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            <polygon points="40,5 75,20 75,60 40,75 5,60 5,20" fill="none" stroke="#d4af37" strokeWidth="0.5" />
            <polygon points="40,15 65,27 65,53 40,65 15,53 15,27" fill="none" stroke="#d4af37" strokeWidth="0.3" />
            <circle cx="40" cy="40" r="8" fill="none" stroke="#d4af37" strokeWidth="0.3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#islamic)" />
      </svg>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes pulse {
          0%,100% { transform: scale(1);    opacity: 0.8; }
          50%      { transform: scale(1.05); opacity: 1;   }
        }
        .quote-enter { animation: fadeUp 0.8s cubic-bezier(0.22,1,0.36,1) forwards; }

        .category-btn {
          background: rgba(212,175,55,0.08);
          border: 1px solid rgba(212,175,55,0.2);
          color: #c9a84c;
          padding: 6px 14px;
          border-radius: 20px;
          cursor: pointer;
          font-size: 11px;
          letter-spacing: 0.05em;
          transition: all 0.2s;
          font-family: 'Lato', sans-serif;
          font-weight: 300;
        }
        .category-btn:hover,
        .category-btn.active {
          background: rgba(212,175,55,0.18);
          border-color: rgba(212,175,55,0.5);
          color: #d4af37;
        }

        .main-btn {
          background: linear-gradient(135deg, #b8860b, #d4af37, #b8860b);
          border: none;
          color: #0a0a12;
          padding: 14px 40px;
          border-radius: 2px;
          cursor: pointer;
          font-family: 'Cinzel Decorative', serif;
          font-size: 12px;
          letter-spacing: 0.15em;
          font-weight: 700;
          transition: all 0.3s;
          box-shadow: 0 4px 20px rgba(212,175,55,0.3);
          text-transform: uppercase;
        }
        .main-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(212,175,55,0.5);
          background: linear-gradient(135deg, #d4af37, #f0d060, #d4af37);
        }
        .main-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

        .history-item {
          border-bottom: 1px solid rgba(212,175,55,0.1);
          padding: 14px 0;
          transition: background 0.2s;
        }
        .history-item:hover { background: rgba(212,175,55,0.03); }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); }
        ::-webkit-scrollbar-thumb { background: rgba(212,175,55,0.3); border-radius: 2px; }
      `}</style>

      {/* ── Page content ── */}
      <div style={{ position: "relative", zIndex: 1, maxWidth: 800, margin: "0 auto", padding: "40px 24px 80px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 50 }}>
          <div style={{ fontSize: 36, marginBottom: 12, lineHeight: 1, fontFamily: arabicFont, color: "#d4af37", animation: "pulse 4s ease-in-out infinite" }}>
            ﷽
          </div>
          <h1 style={{ fontSize: "clamp(22px, 4vw, 36px)", fontWeight: 700, letterSpacing: "0.12em", color: "#d4af37", margin: "0 0 8px", textShadow: "0 0 40px rgba(212,175,55,0.4)" }}>
            AQWAAL
          </h1>
          <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 13, letterSpacing: "0.3em", color: "rgba(212,175,55,0.5)", margin: 0, textTransform: "uppercase" }}>
            Islamic Wisdom · Daily Reminders
          </p>
          <div style={{ width: 80, height: 1, background: "linear-gradient(90deg, transparent, #d4af37, transparent)", margin: "20px auto 0" }} />
        </div>

        {/* Category selector */}
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 11, letterSpacing: "0.2em", color: "rgba(232,213,163,0.4)", marginBottom: 12, textTransform: "uppercase" }}>
            Filter by Theme
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
            <button className={`category-btn ${selectedCategory === "" ? "active" : ""}`} onClick={() => setSelectedCategory("")}>
              All
            </button>
            {CATEGORIES.slice(0, 8).map((cat) => (
              <button
                key={cat}
                className={`category-btn ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(selectedCategory === cat ? "" : cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Quote card */}
        <div style={{
          background: "rgba(212,175,55,0.04)",
          border: "1px solid rgba(212,175,55,0.15)",
          borderRadius: 4,
          padding: "clamp(28px, 5vw, 52px)",
          marginBottom: 32,
          position: "relative",
          overflow: "hidden",
          minHeight: 320,
        }}>
          {/* Corner ornaments */}
          {[
            { top: 12, left: 12, borderTop: "1px solid rgba(212,175,55,0.3)", borderLeft: "1px solid rgba(212,175,55,0.3)" },
            { top: 12, right: 12, borderTop: "1px solid rgba(212,175,55,0.3)", borderRight: "1px solid rgba(212,175,55,0.3)" },
            { bottom: 12, left: 12, borderBottom: "1px solid rgba(212,175,55,0.3)", borderLeft: "1px solid rgba(212,175,55,0.3)" },
            { bottom: 12, right: 12, borderBottom: "1px solid rgba(212,175,55,0.3)", borderRight: "1px solid rgba(212,175,55,0.3)" },
          ].map((style, i) => (
            <div key={i} style={{ position: "absolute", width: 24, height: 24, ...style }} />
          ))}

          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 260, gap: 24 }}>
              <div style={{ width: 50, height: 50, border: "2px solid rgba(212,175,55,0.15)", borderTop: "2px solid #d4af37", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, color: "rgba(212,175,55,0.5)", letterSpacing: "0.2em", fontSize: 12 }}>
                SEEKING WISDOM...
              </p>
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <p style={{ color: "#e06c75", fontFamily: "'Lato', sans-serif", marginBottom: 12 }}>{error}</p>
              <p style={{ color: "rgba(232,213,163,0.4)", fontFamily: "'Lato', sans-serif", fontSize: 12 }}>
                Make sure the backend is running: <code style={{ color: "#d4af37" }}>cd backend && npm run dev</code>
              </p>
            </div>
          ) : quote ? (
            <div className={animating ? "quote-enter" : ""} style={{ textAlign: "center" }}>
              {/* Category badge */}
              <div style={{
                display: "inline-block", marginBottom: 28,
                background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.25)",
                borderRadius: 20, padding: "4px 16px",
                fontFamily: "'Lato', sans-serif", fontWeight: 300,
                fontSize: 10, letterSpacing: "0.25em", color: "rgba(212,175,55,0.7)", textTransform: "uppercase",
              }}>
                {quote.category}
              </div>

              {/* Arabic */}
              {quote.arabic && (
                <div style={{ fontFamily: arabicFont, fontSize: "clamp(22px, 4vw, 32px)", lineHeight: 1.8, color: "#d4af37", marginBottom: 20, direction: "rtl", textShadow: "0 0 30px rgba(212,175,55,0.2)" }}>
                  {quote.arabic}
                </div>
              )}

              {/* Transliteration */}
              {quote.transliteration && (
                <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: "clamp(13px, 2vw, 16px)", color: "rgba(232,213,163,0.5)", marginBottom: 20, lineHeight: 1.7 }}>
                  {quote.transliteration}
                </p>
              )}

              {/* Divider */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "20px 0", justifyContent: "center" }}>
                <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.3))" }} />
                <span style={{ color: "rgba(212,175,55,0.4)", fontSize: 18 }}>✦</span>
                <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, rgba(212,175,55,0.3), transparent)" }} />
              </div>

              {/* Translation */}
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(16px, 2.5vw, 21px)", lineHeight: 1.75, color: "#e8d5a3", marginBottom: 24, fontWeight: 400 }}>
                "{quote.translation}"
              </p>

              {/* Source */}
              <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 12, letterSpacing: "0.1em", color: "rgba(212,175,55,0.6)", marginBottom: 20 }}>
                — {quote.source}
              </p>

              {/* Context */}
              {quote.context && (
                <div style={{ background: "rgba(212,175,55,0.05)", border: "1px solid rgba(212,175,55,0.1)", borderRadius: 2, padding: "14px 20px", marginTop: 8 }}>
                  <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 13, lineHeight: 1.7, color: "rgba(232,213,163,0.55)", margin: 0, fontStyle: "italic" }}>
                    {quote.context}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 260 }}>
              <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, color: "rgba(232,213,163,0.3)", letterSpacing: "0.2em", fontSize: 12 }}>
                Click below to receive wisdom
              </p>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <button className="main-btn" disabled={loading} onClick={() => generateQuote()}>
            {loading ? "Generating..." : "✦  New Quote  ✦"}
          </button>

          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <button
              onClick={() => setShowHistory(!showHistory)}
              style={{ background: "none", border: "none", color: "rgba(212,175,55,0.5)", cursor: "pointer", fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 12, letterSpacing: "0.15em", textDecoration: "underline", textDecorationStyle: "dotted" }}
            >
              {showHistory ? "Hide" : "View"} History ({history.length})
            </button>

            {history.length > 0 && (
              <button
                onClick={clearHistory}
                style={{ background: "none", border: "none", color: "rgba(200,80,80,0.4)", cursor: "pointer", fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 12, letterSpacing: "0.15em" }}
              >
                Clear History
              </button>
            )}
          </div>
        </div>

        {/* History panel */}
        {showHistory && history.length > 0 && (
          <div style={{ marginTop: 40, background: "rgba(212,175,55,0.03)", border: "1px solid rgba(212,175,55,0.1)", borderRadius: 4, padding: 24, maxHeight: 400, overflowY: "auto", animation: "fadeUp 0.4s ease forwards" }}>
            <h3 style={{ fontFamily: "'Cinzel Decorative', serif", fontSize: 13, letterSpacing: "0.15em", color: "#d4af37", marginTop: 0, marginBottom: 20 }}>
              Quote History
            </h3>
            {[...history].reverse().map((q, i) => (
              <div key={q.id || i} className="history-item">
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontFamily: "'Lato', sans-serif", fontSize: 10, letterSpacing: "0.2em", color: "rgba(212,175,55,0.4)", textTransform: "uppercase" }}>
                    {q.category}
                  </span>
                  <span style={{ fontFamily: "'Lato', sans-serif", fontSize: 10, color: "rgba(232,213,163,0.3)" }}>
                    {q.timestamp ? new Date(q.timestamp).toLocaleDateString() : ""}
                  </span>
                </div>
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 14, color: "rgba(232,213,163,0.7)", margin: "0 0 6px", lineHeight: 1.6 }}>
                  "{q.translation}"
                </p>
                <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 11, color: "rgba(212,175,55,0.4)", margin: "0 0 8px" }}>
                  — {q.source}
                </p>
                <button
                  onClick={() => { setQuote(q); setAnimating(false); setTimeout(() => setAnimating(true), 50); setShowHistory(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  style={{ background: "none", border: "none", color: "rgba(212,175,55,0.4)", cursor: "pointer", fontFamily: "'Lato', sans-serif", fontSize: 11, letterSpacing: "0.1em", padding: 0, textDecoration: "underline", textDecorationStyle: "dotted" }}
                >
                  View
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: 60, textAlign: "center" }}>
          <div style={{ width: 60, height: 1, background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.2), transparent)", margin: "0 auto 16px" }} />
          <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 11, letterSpacing: "0.2em", color: "rgba(232,213,163,0.2)", textTransform: "uppercase" }}>
            Subhan Allah · Alhamdulillah · Allahu Akbar
          </p>
          <p style={{ fontFamily: "'Lato', sans-serif", fontWeight: 300, fontSize: 10, color: "rgba(232,213,163,0.12)", marginTop: 8, letterSpacing: "0.05em" }}>
            {history.length} unique quotes generated · duplicate prevention active
          </p>
        </div>

      </div>
    </div>
  );
}
