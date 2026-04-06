import { useState, useRef, useEffect } from "react";

const API_BASE = "http://localhost:8000";

const SUGGESTED_QUERIES = [
  "Predict the winner of the 2026 FIFA World Cup Final",
  "Who will win the Champions League this season?",
  "Analyze Brazil vs Argentina historical rivalry",
  "Which team has the best defense in the Premier League 2025?",
  "Predict the top scorer at Euro 2026",
];

const SPORT_ICONS = ["⚽", "🏆", "🎯", "📊", "🔍"];

// Animated typing dots
function TypingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#00e5ff",
            display: "inline-block",
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </span>
  );
}

// Hexagon background pattern SVG
function HexGrid() {
  return (
    <svg
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0, opacity: 0.04 }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="hex" x="0" y="0" width="56" height="48" patternUnits="userSpaceOnUse">
          <polygon
            points="14,2 42,2 56,24 42,46 14,46 0,24"
            fill="none"
            stroke="#00e5ff"
            strokeWidth="0.8"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hex)" />
    </svg>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div style={{
      background: "linear-gradient(135deg, #0d1525 0%, #111d2e 100%)",
      border: "1px solid #1a2d45",
      borderRadius: 12,
      padding: "16px 20px",
      display: "flex",
      alignItems: "center",
      gap: 14,
      flex: 1,
      minWidth: 140,
    }}>
      <span style={{ fontSize: 24 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 11, color: "#4a6080", fontFamily: "'DM Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>{label}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: "#00e5ff", fontFamily: "'Bebas Neue', cursive", letterSpacing: 1 }}>{value}</div>
      </div>
    </div>
  );
}

function ResultCard({ item, index }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{
      background: "linear-gradient(135deg, #0b1622 0%, #0f1e30 60%, #0b1622 100%)",
      border: "1px solid",
      borderColor: item.success ? "#1a3a52" : "#3a1a1a",
      borderRadius: 16,
      padding: "24px 28px",
      position: "relative",
      overflow: "hidden",
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(16px)",
      transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)",
    }}>
      {/* Accent bar */}
      <div style={{
        position: "absolute",
        top: 0, left: 0,
        width: "100%", height: 3,
        background: item.success
          ? "linear-gradient(90deg, #00e5ff, #00ff88)"
          : "linear-gradient(90deg, #ff3d57, #ff8c00)",
        borderRadius: "16px 16px 0 0",
      }} />

      {/* Query label */}
      <div style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        marginBottom: 14,
      }}>
        <span style={{
          background: item.success ? "rgba(0,229,255,0.1)" : "rgba(255,61,87,0.1)",
          border: `1px solid ${item.success ? "#00e5ff33" : "#ff3d5733"}`,
          borderRadius: 8,
          padding: "4px 10px",
          fontSize: 11,
          fontFamily: "'DM Mono', monospace",
          color: item.success ? "#00e5ff" : "#ff3d57",
          letterSpacing: 1,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          marginTop: 2,
        }}>
          #{String(index + 1).padStart(2, "0")} {item.success ? "SCOUT REPORT" : "ERROR"}
        </span>
        <p style={{
          fontSize: 15,
          color: "#7a9ab5",
          fontFamily: "'DM Mono', monospace",
          lineHeight: 1.5,
          margin: 0,
        }}>
          {item.query}
        </p>
      </div>

      {/* Answer */}
      <p style={{
        fontSize: 17,
        lineHeight: 1.75,
        color: "#dae8f5",
        fontFamily: "'Barlow Condensed', sans-serif",
        fontWeight: 400,
        margin: 0,
        letterSpacing: 0.3,
      }}>
        {item.success ? item.result : `⚠ ${item.error}`}
      </p>

      {/* Timestamp */}
      <div style={{
        marginTop: 16,
        fontSize: 11,
        color: "#2a4560",
        fontFamily: "'DM Mono', monospace",
        letterSpacing: 1,
      }}>
        {new Date(item.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // null | 'online' | 'offline'
  const [queryCount, setQueryCount] = useState(0);
  const textareaRef = useRef(null);
  const resultsRef = useRef(null);

  // Check backend health on mount
  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then((r) => r.ok ? setStatus("online") : setStatus("offline"))
      .catch(() => setStatus("offline"));
  }, []);

  const handleSubmit = async () => {
    const q = query.trim();
    if (!q || loading) return;
    setLoading(true);
    setQueryCount((c) => c + 1);

    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      setResults((prev) => [{ ...data, timestamp: Date.now() }, ...prev]);
    } catch (err) {
      setResults((prev) => [{
        success: false,
        error: "Cannot connect to backend. Make sure the server is running on port 8000.",
        query: q,
        timestamp: Date.now(),
      }, ...prev]);
    } finally {
      setLoading(false);
      setQuery("");
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <>
      {/* Global styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@300;400;500&family=Barlow+Condensed:wght@300;400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #060c14; color: #e0eaf5; font-family: 'Barlow Condensed', sans-serif; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0a111d; }
        ::-webkit-scrollbar-thumb { background: #1a3050; border-radius: 4px; }
        textarea { resize: none; outline: none; }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 1; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>

      <HexGrid />

      {/* Ambient glows */}
      <div style={{ position: "fixed", top: -200, left: -100, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,255,0.06) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: -200, right: -100, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,255,136,0.04) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", flexDirection: "column" }}>

        {/* ── HEADER ── */}
        <header style={{
          borderBottom: "1px solid #0f1e2e",
          padding: "0 32px",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backdropFilter: "blur(12px)",
          background: "rgba(6,12,20,0.85)",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ position: "relative" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #00e5ff 0%, #00a8cc 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚽</div>
              <div style={{ position: "absolute", inset: 0, borderRadius: 10, border: "2px solid #00e5ff", animation: "pulse-ring 2s ease-out infinite", opacity: 0 }} />
            </div>
            <div>
              <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: 22, letterSpacing: 2, color: "#ffffff", lineHeight: 1 }}>SPORTS AI SCOUT</div>
              <div style={{ fontSize: 10, color: "#2a6080", fontFamily: "'DM Mono', monospace", letterSpacing: 2, textTransform: "uppercase" }}>Powered by CrewAI + OpenRouter</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 8, height: 8, borderRadius: "50%",
              background: status === "online" ? "#00ff88" : status === "offline" ? "#ff3d57" : "#ffe600",
              boxShadow: status === "online" ? "0 0 8px #00ff88" : "none",
            }} />
            <span style={{ fontSize: 12, fontFamily: "'DM Mono', monospace", color: status === "online" ? "#00ff88" : status === "offline" ? "#ff3d57" : "#ffe600", letterSpacing: 1 }}>
              {status === "online" ? "BACKEND LIVE" : status === "offline" ? "BACKEND OFFLINE" : "CONNECTING..."}
            </span>
          </div>
        </header>

        {/* ── HERO ── */}
        <div style={{ textAlign: "center", padding: "56px 32px 32px", animation: "fadeIn 0.6s ease" }}>
          <div style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#00e5ff", letterSpacing: 4, textTransform: "uppercase", marginBottom: 16 }}>
            // Agentic AI · Sports Intelligence
          </div>
          <h1 style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: "clamp(52px, 8vw, 96px)",
            letterSpacing: 4,
            lineHeight: 0.95,
            background: "linear-gradient(135deg, #ffffff 0%, #a0c8e0 50%, #00e5ff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            marginBottom: 16,
          }}>
            PREDICT.<br />ANALYZE.<br />DOMINATE.
          </h1>
          <p style={{ fontSize: 17, color: "#4a7090", maxWidth: 520, margin: "0 auto", lineHeight: 1.6, fontWeight: 300, letterSpacing: 0.3 }}>
            Your AI-powered sports analyst. Ask anything about match predictions, team analytics, or tournament forecasts.
          </p>
        </div>

        {/* ── STATS ROW ── */}
        <div style={{ display: "flex", gap: 12, padding: "0 32px 32px", maxWidth: 900, margin: "0 auto", width: "100%", flexWrap: "wrap" }}>
          <StatCard icon="🎯" label="Queries Run" value={String(queryCount).padStart(2, "0")} />
          <StatCard icon="⚽" label="Model" value="GPT-3.5" />
          <StatCard icon="🤖" label="Framework" value="CrewAI" />
          <StatCard icon="🌐" label="Provider" value="OpenRouter" />
        </div>

        {/* ── INPUT AREA ── */}
        <div style={{ padding: "0 32px 32px", maxWidth: 900, margin: "0 auto", width: "100%" }}>
          <div style={{
            background: "linear-gradient(135deg, #0d1525 0%, #0f1c2c 100%)",
            border: "1px solid #1a2d45",
            borderRadius: 20,
            padding: 4,
            boxShadow: "0 0 40px rgba(0,229,255,0.05), 0 20px 60px rgba(0,0,0,0.4)",
            transition: "border-color 0.2s",
          }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 0 }}>
              <textarea
                ref={textareaRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask your sports question... (e.g. Predict winner of 2026 World Cup)"
                rows={3}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  color: "#dae8f5",
                  fontFamily: "'Barlow Condensed', sans-serif",
                  fontSize: 18,
                  fontWeight: 400,
                  letterSpacing: 0.3,
                  padding: "20px 20px 16px",
                  lineHeight: 1.5,
                  caretColor: "#00e5ff",
                }}
              />
              <button
                onClick={handleSubmit}
                disabled={loading || !query.trim()}
                style={{
                  margin: 8,
                  padding: "14px 28px",
                  borderRadius: 14,
                  border: "none",
                  background: loading || !query.trim()
                    ? "linear-gradient(135deg, #0f2030, #0d1a28)"
                    : "linear-gradient(135deg, #00c4d8 0%, #0095aa 100%)",
                  color: loading || !query.trim() ? "#2a5060" : "#ffffff",
                  fontFamily: "'Bebas Neue', cursive",
                  fontSize: 16,
                  letterSpacing: 2,
                  cursor: loading || !query.trim() ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: loading || !query.trim() ? "none" : "0 4px 20px rgba(0,196,216,0.3)",
                }}
              >
                {loading ? <><TypingDots /> SCOUTING</> : "▶ ANALYZE"}
              </button>
            </div>
          </div>

          {/* Keyboard hint */}
          <div style={{ fontSize: 11, color: "#1e3448", fontFamily: "'DM Mono', monospace", letterSpacing: 1, marginTop: 10, paddingLeft: 4 }}>
            ENTER to submit · SHIFT+ENTER for new line
          </div>

          {/* ── SUGGESTED QUERIES ── */}
          <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 8 }}>
            {SUGGESTED_QUERIES.map((q, i) => (
              <button
                key={i}
                onClick={() => setQuery(q)}
                style={{
                  background: "transparent",
                  border: "1px solid #1a2d45",
                  borderRadius: 100,
                  padding: "6px 14px",
                  color: "#4a7090",
                  fontFamily: "'Barlow Condensed', sans-serif",
                  fontSize: 13,
                  letterSpacing: 0.3,
                  cursor: "pointer",
                  transition: "all 0.15s",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = "#00e5ff"; e.currentTarget.style.color = "#00e5ff"; e.currentTarget.style.background = "rgba(0,229,255,0.05)"; }}
                onMouseOut={(e) => { e.currentTarget.style.borderColor = "#1a2d45"; e.currentTarget.style.color = "#4a7090"; e.currentTarget.style.background = "transparent"; }}
              >
                <span>{SPORT_ICONS[i]}</span> {q}
              </button>
            ))}
          </div>
        </div>

        {/* ── RESULTS ── */}
        {results.length > 0 && (
          <div ref={resultsRef} style={{ padding: "0 32px 60px", maxWidth: 900, margin: "0 auto", width: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ height: 1, flex: 1, background: "linear-gradient(90deg, #0f1e2e, transparent)" }} />
              <span style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#1e3448", letterSpacing: 2, textTransform: "uppercase" }}>
                Scout Reports · {results.length} result{results.length !== 1 ? "s" : ""}
              </span>
              <div style={{ height: 1, flex: 1, background: "linear-gradient(90deg, transparent, #0f1e2e)" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {results.map((item, i) => (
                <ResultCard key={item.timestamp} item={item} index={results.length - 1 - i} />
              ))}
            </div>
          </div>
        )}

        {/* ── EMPTY STATE ── */}
        {results.length === 0 && !loading && (
          <div style={{ textAlign: "center", padding: "32px 32px 80px", color: "#1e3448" }}>
            <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.4 }}>🏟️</div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: 2, textTransform: "uppercase" }}>
              No reports yet · Ask your first question
            </div>
          </div>
        )}

        {/* ── FOOTER ── */}
        <footer style={{
          marginTop: "auto",
          borderTop: "1px solid #0d1a28",
          padding: "16px 32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
        }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#1e3448", letterSpacing: 1 }}>
            SPORTS AI SCOUT · CrewAI + FastAPI + React
          </span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#1e3448", letterSpacing: 1 }}>
            BACKEND → localhost:8000
          </span>
        </footer>
      </div>
    </>
  );
}
