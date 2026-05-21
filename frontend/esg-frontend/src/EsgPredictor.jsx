
import { useState, useEffect, useRef } from "react";
 
// ── Config ──────────────────────────────────────────────────────────────────
const API = "http://localhost:8001";
 
// ── Design tokens ────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=Figtree:wght@300;400;500;600;700&display=swap');
 
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
 
  :root {
    --bg:        #0a0f0a;
    --surface:   #111811;
    --surface2:  #192019;
    --border:    #2a382a;
    --text:      #e8f0e8;
    --muted:     #6b8a6b;
    --accent:    #4ade80;
    --accent2:   #86efac;
    --danger:    #f87171;
    --warn:      #fbbf24;
    --info:      #60a5fa;
    --purple:    #a78bfa;
 
    --risk-negligible: #4ade80;
    --risk-low:        #86efac;
    --risk-medium:     #fbbf24;
    --risk-high:       #f87171;
    --risk-severe:     #a78bfa;
  }
 
  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'Figtree', sans-serif;
    font-weight: 400;
    min-height: 100vh;
  }
 
  .app {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem 1.5rem;
  }
 
  /* ── Header ── */
  .header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 3rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid var(--border);
  }
  .header-left h1 {
    font-family: 'DM Serif Display', serif;
    font-size: clamp(2rem, 4vw, 3rem);
    color: var(--accent);
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .header-left p {
    color: var(--muted);
    font-size: 0.875rem;
    margin-top: 0.5rem;
    font-family: 'DM Mono', monospace;
    letter-spacing: 0.05em;
  }
  .model-badges {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.75rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-family: 'DM Mono', monospace;
    font-weight: 500;
    letter-spacing: 0.04em;
  }
  .badge-green  { background: rgba(74,222,128,.15); color: var(--accent); border: 1px solid rgba(74,222,128,.3); }
  .badge-blue   { background: rgba(96,165,250,.15);  color: var(--info);   border: 1px solid rgba(96,165,250,.3); }
  .badge-purple { background: rgba(167,139,250,.15); color: var(--purple); border: 1px solid rgba(167,139,250,.3); }
  .badge-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
 
  /* ── Stats row ── */
  .stats-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 1rem;
    margin-bottom: 2.5rem;
  }
  .stat-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.25rem 1.5rem;
  }
  .stat-label {
    font-size: 0.7rem;
    color: var(--muted);
    font-family: 'DM Mono', monospace;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 0.5rem;
  }
  .stat-value {
    font-family: 'DM Serif Display', serif;
    font-size: 1.75rem;
    color: var(--accent);
    line-height: 1;
  }
  .stat-sub {
    font-size: 0.75rem;
    color: var(--muted);
    margin-top: 0.25rem;
  }
 
  /* ── Main grid ── */
  .main-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
    margin-bottom: 2rem;
  }
  @media (max-width: 768px) { .main-grid { grid-template-columns: 1fr; } }
 
  /* ── Card ── */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 1.75rem;
  }
  .card-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.15rem;
    color: var(--text);
    margin-bottom: 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .card-title span { font-size: 1.2rem; }
 
  /* ── Search ── */
  .search-wrap { position: relative; }
  .search-input {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    color: var(--text);
    padding: 0.85rem 1rem 0.85rem 2.75rem;
    font-size: 0.95rem;
    font-family: 'Figtree', sans-serif;
    outline: none;
    transition: border-color .2s;
  }
  .search-input:focus { border-color: var(--accent); }
  .search-icon {
    position: absolute;
    left: 0.9rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--muted);
    font-size: 1rem;
    pointer-events: none;
  }
  .dropdown {
    position: absolute;
    top: calc(100% + 6px);
    left: 0; right: 0;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    max-height: 260px;
    overflow-y: auto;
    z-index: 50;
    box-shadow: 0 20px 60px rgba(0,0,0,.6);
  }
  .dropdown-item {
    padding: 0.75rem 1rem;
    cursor: pointer;
    border-bottom: 1px solid var(--border);
    transition: background .15s;
  }
  .dropdown-item:last-child { border-bottom: none; }
  .dropdown-item:hover { background: var(--surface); }
  .dropdown-name { font-weight: 600; font-size: 0.9rem; }
  .dropdown-meta { font-size: 0.75rem; color: var(--muted); margin-top: 2px; }
  .dropdown-empty { padding: 1rem; color: var(--muted); font-size: 0.875rem; text-align: center; }
 
  /* ── Button ── */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border-radius: 10px;
    font-family: 'Figtree', sans-serif;
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    border: none;
    transition: all .2s;
  }
  .btn-primary {
    background: var(--accent);
    color: #0a0f0a;
    width: 100%;
    margin-top: 1rem;
  }
  .btn-primary:hover:not(:disabled) { background: var(--accent2); transform: translateY(-1px); }
  .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
  .btn-ghost {
    background: transparent;
    color: var(--muted);
    border: 1px solid var(--border);
    font-size: 0.8rem;
    padding: 0.4rem 0.9rem;
  }
  .btn-ghost:hover { border-color: var(--accent); color: var(--accent); }
  .btn-tab {
    background: transparent;
    color: var(--muted);
    border-bottom: 2px solid transparent;
    border-radius: 0;
    padding: 0.5rem 0;
    font-size: 0.85rem;
  }
  .btn-tab.active { color: var(--accent); border-color: var(--accent); }
 
  /* ── Tabs ── */
  .tabs { display: flex; gap: 1.5rem; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border); }
 
  /* ── Form fields ── */
  .field { margin-bottom: 1rem; }
  .label {
    display: block;
    font-size: 0.75rem;
    color: var(--muted);
    font-family: 'DM Mono', monospace;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-bottom: 0.4rem;
  }
  .input {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 8px;
    color: var(--text);
    padding: 0.65rem 0.85rem;
    font-size: 0.9rem;
    font-family: 'Figtree', sans-serif;
    outline: none;
    transition: border-color .2s;
  }
  .input:focus { border-color: var(--accent); }
  .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
 
  /* ── Results panel ── */
  .results-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 1.75rem;
    margin-bottom: 1.5rem;
    animation: slideUp 0.3s ease;
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
 
  .company-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
    padding-bottom: 1.25rem;
    border-bottom: 1px solid var(--border);
  }
  .company-name {
    font-family: 'DM Serif Display', serif;
    font-size: 1.4rem;
    color: var(--text);
  }
  .company-meta { font-size: 0.8rem; color: var(--muted); margin-top: 4px; }
 
  .risk-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border-radius: 999px;
    font-weight: 700;
    font-size: 0.85rem;
    font-family: 'DM Mono', monospace;
    letter-spacing: 0.05em;
  }
 
  /* ── Model comparison ── */
  .models-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }
  @media (max-width: 600px) { .models-grid { grid-template-columns: 1fr; } }
 
  .model-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.25rem;
    position: relative;
    overflow: hidden;
  }
  .model-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
  }
  .model-card.rf::before  { background: var(--accent); }
  .model-card.gb::before  { background: var(--info); }
 
  .model-name { font-size: 0.7rem; color: var(--muted); font-family: 'DM Mono', monospace; letter-spacing: 0.08em; text-transform: uppercase; }
  .model-prediction { font-family: 'DM Serif Display', serif; font-size: 1.5rem; margin: 0.4rem 0; }
  .model-confidence { font-size: 0.8rem; color: var(--muted); }
 
  /* ── Probability bars ── */
  .prob-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
    font-size: 0.82rem;
  }
  .prob-label { width: 80px; color: var(--muted); font-family: 'DM Mono', monospace; font-size: 0.72rem; }
  .prob-bar-wrap { flex: 1; background: var(--surface2); border-radius: 4px; height: 6px; overflow: hidden; }
  .prob-bar { height: 100%; border-radius: 4px; transition: width 0.6s ease; }
  .prob-pct { width: 36px; text-align: right; font-family: 'DM Mono', monospace; color: var(--muted); font-size: 0.72rem; }
 
  /* ── Scores grid ── */
  .scores-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; margin-top: 1.25rem; }
  @media (max-width: 600px) { .scores-grid { grid-template-columns: repeat(2, 1fr); } }
  .score-box {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 1rem;
    text-align: center;
  }
  .score-icon { font-size: 1.2rem; margin-bottom: 0.25rem; }
  .score-val { font-family: 'DM Serif Display', serif; font-size: 1.3rem; }
  .score-name { font-size: 0.68rem; color: var(--muted); font-family: 'DM Mono', monospace; text-transform: uppercase; letter-spacing: 0.06em; }
 
  /* ── Ensemble banner ── */
  .ensemble-banner {
    border-radius: 12px;
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-weight: 600;
    font-size: 0.9rem;
    margin-bottom: 1.25rem;
  }
  .ensemble-label { font-size: 0.7rem; color: var(--muted); font-family: 'DM Mono', monospace; letter-spacing: 0.08em; text-transform: uppercase; display: block; font-weight: 400; margin-bottom: 2px; }
 
  /* ── Dataset viz ── */
  .dist-row { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.6rem; }
  .dist-label { width: 90px; font-size: 0.78rem; color: var(--muted); }
  .dist-bar-wrap { flex: 1; background: var(--surface2); border-radius: 4px; height: 8px; }
  .dist-bar { height: 100%; border-radius: 4px; }
  .dist-count { width: 32px; text-align: right; font-size: 0.78rem; font-family: 'DM Mono', monospace; color: var(--muted); }
 
  /* ── Error & Loading ── */
  .error-box {
    background: rgba(248,113,113,.1);
    border: 1px solid rgba(248,113,113,.3);
    border-radius: 10px;
    padding: 1rem 1.25rem;
    color: var(--danger);
    font-size: 0.875rem;
    margin-top: 1rem;
  }
  .loader {
    display: inline-block;
    width: 16px; height: 16px;
    border: 2px solid rgba(74,222,128,.3);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
 
  .section-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.1rem;
    color: var(--text);
    margin: 0.75rem 0 1rem;
  }
 
  /* ── Actual vs Predicted ── */
  .accuracy-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.72rem;
    font-family: 'DM Mono', monospace;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
  }
  .accuracy-match { background: rgba(74,222,128,.15); color: var(--accent); }
  .accuracy-miss  { background: rgba(248,113,113,.15); color: var(--danger); }
 
  select.input { cursor: pointer; }
`;
 
// ── Color helpers ──────────────────────────────────────────────────────────
const RISK_COLORS = {
  Negligible: { bg: "rgba(74,222,128,.15)", text: "#4ade80", bar: "#4ade80" },
  Low:        { bg: "rgba(134,239,172,.15)", text: "#86efac", bar: "#86efac" },
  Medium:     { bg: "rgba(251,191,36,.15)",  text: "#fbbf24", bar: "#fbbf24" },
  High:       { bg: "rgba(248,113,113,.15)", text: "#f87171", bar: "#f87171" },
  Severe:     { bg: "rgba(167,139,250,.15)", text: "#a78bfa", bar: "#a78bfa" },
};
const riskColor = (r) => RISK_COLORS[r] || { bg: "rgba(107,138,107,.15)", text: "#6b8a6b", bar: "#6b8a6b" };
 
// ── Sub-components ─────────────────────────────────────────────────────────
function RiskPill({ risk }) {
  const c = riskColor(risk);
  return (
    <span className="risk-pill" style={{ background: c.bg, color: c.text, border: `1px solid ${c.text}33` }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: c.text, display: "inline-block" }} />
      {risk}
    </span>
  );
}
 
function ProbBars({ probabilities }) {
  return (
    <div style={{ marginTop: "0.75rem" }}>
      {Object.entries(probabilities).sort((a, b) => b[1] - a[1]).map(([cls, pct]) => (
        <div className="prob-row" key={cls}>
          <span className="prob-label">{cls}</span>
          <div className="prob-bar-wrap">
            <div className="prob-bar" style={{ width: `${pct}%`, background: riskColor(cls).bar }} />
          </div>
          <span className="prob-pct">{pct}%</span>
        </div>
      ))}
    </div>
  );
}
 
function ModelCard({ title, data, className }) {
  const c = riskColor(data.prediction);
  return (
    <div className={`model-card ${className}`}>
      <div className="model-name">{title}</div>
      <div className="model-prediction" style={{ color: c.text }}>{data.prediction}</div>
      <div className="model-confidence">{data.confidence}% confidence</div>
      <ProbBars probabilities={data.probabilities} />
    </div>
  );
}
 
function ScoreBox({ icon, label, value }) {
  const score = parseFloat(value);
  const color = score > 30 ? "#f87171" : score > 20 ? "#fbbf24" : "#4ade80";
  return (
    <div className="score-box">
      <div className="score-icon">{icon}</div>
      <div className="score-val" style={{ color }}>{isNaN(score) ? "–" : score.toFixed(1)}</div>
      <div className="score-name">{label}</div>
    </div>
  );
}
 
// ── Search Tab ─────────────────────────────────────────────────────────────
function SearchTab({ onResult, onError, loading, setLoading }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showDrop, setShowDrop] = useState(false);
  const debounce = useRef(null);
 
  const fetchSuggestions = (q) => {
    clearTimeout(debounce.current);
    if (q.length < 2) { setSuggestions([]); return; }
    debounce.current = setTimeout(async () => {
      try {
        const r = await fetch(`${API}/companies/search?q=${encodeURIComponent(q)}&limit=8`);
        const d = await r.json();
        setSuggestions(d.results || []);
        setShowDrop(true);
      } catch {}
    }, 300);
  };
 
  const handleSelect = (company) => {
    setSelected(company);
    setQuery(company.Name);
    setShowDrop(false);
    setSuggestions([]);
  };
 
  const predict = async () => {
    const name = selected?.Name || query;
    if (!name.trim()) return;
    setLoading(true);
    onError(null);
    try {
      const r = await fetch(`${API}/predict/by-name`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_name: name }),
      });
      if (!r.ok) {
        const e = await r.json();
        throw new Error(e.detail || "Prediction failed");
      }
      onResult(await r.json());
    } catch (e) {
      onError(e.message);
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div>
      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          placeholder="Search company name or ticker (e.g. Apple, MSFT)…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSelected(null); fetchSuggestions(e.target.value); setShowDrop(true); }}
          onFocus={() => suggestions.length && setShowDrop(true)}
          onBlur={() => setTimeout(() => setShowDrop(false), 200)}
        />
        {showDrop && (
          <div className="dropdown">
            {suggestions.length === 0
              ? <div className="dropdown-empty">No matches</div>
              : suggestions.map((c) => (
                <div className="dropdown-item" key={c.Symbol} onMouseDown={() => handleSelect(c)}>
                  <div className="dropdown-name">{c.Name} <span style={{ color: "#6b8a6b", fontSize: "0.75rem" }}>({c.Symbol})</span></div>
                  <div className="dropdown-meta">{c.Sector} · <RiskPill risk={c["ESG Risk Level"]} /></div>
                </div>
              ))}
          </div>
        )}
      </div>
      <button className="btn btn-primary" onClick={predict} disabled={loading || !query.trim()}>
        {loading ? <><span className="loader" /> Predicting…</> : "⚡ Predict ESG Risk"}
      </button>
    </div>
  );
}
 
// ── Manual Tab ─────────────────────────────────────────────────────────────
function ManualTab({ onResult, onError, loading, setLoading }) {
  const [form, setForm] = useState({
    total_esg: "", env_score: "", gov_score: "", social_score: "",
    controversy_score: "", sector: "", industry: "", controversy_level: "",
  });
 
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
 
  const predict = async () => {
    setLoading(true);
    onError(null);
    try {
      const payload = {
        total_esg: parseFloat(form.total_esg) || 0,
        env_score: parseFloat(form.env_score) || 0,
        gov_score: parseFloat(form.gov_score) || 0,
        social_score: parseFloat(form.social_score) || 0,
        controversy_score: parseFloat(form.controversy_score) || 0,
        sector: form.sector || "Unknown",
        industry: form.industry || "Unknown",
        controversy_level: form.controversy_level || "Unknown",
      };
      const r = await fetch(`${API}/predict/manual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) throw new Error("Prediction failed");
      onResult(await r.json());
    } catch (e) {
      onError(e.message);
    } finally {
      setLoading(false);
    }
  };
 
  const isValid = form.total_esg && form.env_score && form.gov_score && form.social_score;
 
  return (
    <div>
      <div className="field-row">
        <div className="field">
          <label className="label">Total ESG Score</label>
          <input className="input" type="number" placeholder="e.g. 24.5" value={form.total_esg} onChange={set("total_esg")} />
        </div>
        <div className="field">
          <label className="label">Environment Score</label>
          <input className="input" type="number" placeholder="e.g. 8.2" value={form.env_score} onChange={set("env_score")} />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label className="label">Governance Score</label>
          <input className="input" type="number" placeholder="e.g. 9.1" value={form.gov_score} onChange={set("gov_score")} />
        </div>
        <div className="field">
          <label className="label">Social Score</label>
          <input className="input" type="number" placeholder="e.g. 7.0" value={form.social_score} onChange={set("social_score")} />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label className="label">Controversy Score</label>
          <input className="input" type="number" placeholder="e.g. 3.0" value={form.controversy_score} onChange={set("controversy_score")} />
        </div>
        <div className="field">
          <label className="label">Controversy Level</label>
          <select className="input" value={form.controversy_level} onChange={set("controversy_level")}>
            <option value="">Select…</option>
            {["None Controversy Level","Low Controversy Level","Moderate Controversy Level","Significant Controversy Level","High Controversy Level","Severe Controversy Level"].map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label className="label">Sector (optional)</label>
          <input className="input" placeholder="e.g. Technology" value={form.sector} onChange={set("sector")} />
        </div>
        <div className="field">
          <label className="label">Industry (optional)</label>
          <input className="input" placeholder="e.g. Software" value={form.industry} onChange={set("industry")} />
        </div>
      </div>
      <button className="btn btn-primary" onClick={predict} disabled={loading || !isValid}>
        {loading ? <><span className="loader" /> Predicting…</> : "⚡ Predict ESG Risk"}
      </button>
    </div>
  );
}
 
// ── Results ────────────────────────────────────────────────────────────────
function ResultPanel({ result }) {
  if (!result) return null;
  const { company, input_scores, predictions } = result;
  const ensemble = predictions.ensemble_prediction;
  const ec = riskColor(ensemble);
 
  const isMatch = company && company.actual_esg_level === ensemble;
 
  return (
    <div className="results-card">
      {company && (
        <div className="company-header">
          <div>
            <div className="company-name">{company.name}</div>
            <div className="company-meta">
              {company.symbol} · {company.sector} · {company.industry}
            </div>
            {company.actual_esg_level && company.actual_esg_level !== "Unknown" && (
              <div style={{ marginTop: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.78rem", color: "var(--muted)" }}>
                Actual: <RiskPill risk={company.actual_esg_level} />
                <span className={`accuracy-tag ${isMatch ? "accuracy-match" : "accuracy-miss"}`}>
                  {isMatch ? "✓ Correct" : "✗ Differs"}
                </span>
              </div>
            )}
          </div>
          <RiskPill risk={ensemble} />
        </div>
      )}
 
      {/* Ensemble */}
      <div className="ensemble-banner" style={{ background: ec.bg, border: `1px solid ${ec.text}33` }}>
        <div>
          <span className="ensemble-label">Ensemble Prediction</span>
          <span style={{ color: ec.text, fontSize: "1.1rem", fontFamily: "'DM Serif Display', serif" }}>{ensemble} ESG Risk</span>
        </div>
      </div>
 
      {/* Two models */}
      <div className="models-grid">
        <ModelCard title="🌲 Random Forest" data={predictions.random_forest} className="rf" />
        <ModelCard title="📈 Gradient Boosting" data={predictions.gradient_boosting} className="gb" />
      </div>
 
      {/* Scores */}
      {input_scores && (
        <>
          <div className="section-title" style={{ fontSize: "0.85rem", color: "var(--muted)", fontFamily: "'DM Mono', monospace", letterSpacing: "0.06em", textTransform: "uppercase", margin: "0 0 0.75rem" }}>
            Input Scores
          </div>
          <div className="scores-grid">
            <ScoreBox icon="🌿" label="Environment" value={input_scores.environment ?? input_scores.env_score} />
            <ScoreBox icon="⚖️" label="Governance"  value={input_scores.governance ?? input_scores.gov_score} />
            <ScoreBox icon="👥" label="Social"      value={input_scores.social ?? input_scores.social_score} />
            <ScoreBox icon="📊" label="Total ESG"   value={input_scores.total_esg} />
          </div>
        </>
      )}
    </div>
  );
}
 
// ── Dataset Stats ──────────────────────────────────────────────────────────
function DatasetPanel({ stats }) {
  if (!stats) return null;
  const total = Object.values(stats.risk_distribution).reduce((a, b) => a + b, 0);
  return (
    <div className="card">
      <div className="card-title"><span>📊</span> Dataset Distribution</div>
      {Object.entries(stats.risk_distribution).map(([risk, count]) => (
        <div className="dist-row" key={risk}>
          <span className="dist-label">{risk}</span>
          <div className="dist-bar-wrap">
            <div className="dist-bar" style={{ width: `${(count / total) * 100}%`, background: riskColor(risk).bar }} />
          </div>
          <span className="dist-count">{count}</span>
        </div>
      ))}
      <div style={{ marginTop: "1.25rem", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
        <div className="section-title" style={{ fontSize: "0.85rem", color: "var(--muted)", fontFamily: "DM Mono, monospace", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
          Avg Scores (Dataset)
        </div>
        <div className="scores-grid">
          {Object.entries(stats.average_scores).map(([k, v]) => (
            <ScoreBox key={k} icon={k === "total_esg" ? "📊" : k === "environment" ? "🌿" : k === "governance" ? "⚖️" : "👥"}
              label={k.replace("_", " ")} value={v} />
          ))}
        </div>
      </div>
    </div>
  );
}
 
// ── App ────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("search");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState(null);
  const [stats, setStats] = useState(null);
 
  useEffect(() => {
    fetch(`${API}/meta`).then(r => r.json()).then(setMeta).catch(() => {});
    fetch(`${API}/dataset/stats`).then(r => r.json()).then(setStats).catch(() => {});
  }, []);
 
  const handleResult = (r) => { setResult(r); setError(null); };
  const handleError  = (e) => { if (e) setError(e); };
 
  return (
    <>
      <style>{styles}</style>
      <div className="app">
        {/* Header */}
        <div className="header">
          <div className="header-left">
            <h1>ESG Risk Predictor</h1>
            <p>S&P 500 · ML-powered · {meta?.total_companies || 503} companies</p>
          </div>
          <div className="model-badges">
            <span className="badge badge-green"><span className="badge-dot" />Random Forest {meta ? `${(meta.model_accuracy.random_forest * 100).toFixed(1)}%` : ""}</span>
            <span className="badge badge-blue"><span className="badge-dot" />Gradient Boosting {meta ? `${(meta.model_accuracy.gradient_boosting * 100).toFixed(1)}%` : ""}</span>
            <span className="badge badge-purple"><span className="badge-dot" />Ensemble</span>
          </div>
        </div>
 
        {/* Stats */}
        {meta && (
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-label">Companies Trained</div>
              <div className="stat-value">{meta.total_companies}</div>
              <div className="stat-sub">S&P 500 dataset</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">RF Accuracy</div>
              <div className="stat-value">{(meta.model_accuracy.random_forest * 100).toFixed(1)}%</div>
              <div className="stat-sub">Test set</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">GB Accuracy</div>
              <div className="stat-value">{(meta.model_accuracy.gradient_boosting * 100).toFixed(1)}%</div>
              <div className="stat-sub">Test set</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Features</div>
              <div className="stat-value">{meta.features?.length || 8}</div>
              <div className="stat-sub">ESG + sector signals</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Risk Classes</div>
              <div className="stat-value">{meta.risk_classes?.length || 5}</div>
              <div className="stat-sub">Negligible → Severe</div>
            </div>
          </div>
        )}
 
        {/* Main */}
        <div className="main-grid">
          {/* Predict Card */}
          <div className="card">
            <div className="card-title"><span>🎯</span> Predict ESG Risk</div>
            <div className="tabs">
              {["search", "manual"].map((t) => (
                <button key={t} className={`btn btn-tab ${tab === t ? "active" : ""}`} onClick={() => { setTab(t); setResult(null); setError(null); }}>
                  {t === "search" ? "🔍 By Company Name" : "✏️ Manual Scores"}
                </button>
              ))}
            </div>
            {tab === "search"
              ? <SearchTab onResult={handleResult} onError={handleError} loading={loading} setLoading={setLoading} />
              : <ManualTab  onResult={handleResult} onError={handleError} loading={loading} setLoading={setLoading} />
            }
            {error && <div className="error-box">⚠️ {error}</div>}
          </div>
 
          {/* Dataset Panel */}
          <DatasetPanel stats={stats} />
        </div>
 
        {/* Results */}
        <ResultPanel result={result} />
      </div>
    </>
  );
}
 
