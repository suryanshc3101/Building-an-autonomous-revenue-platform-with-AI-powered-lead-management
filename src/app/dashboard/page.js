"use client";
import { useState } from "react";

/* ─── Design Tokens ─── */
const C = {
  bg: "#0A0F0D",
  accent: "#10B981",
  accentDk: "#059669",
  text: "#F1F5F2",
  muted: "rgba(241,245,242,0.5)",
  subtle: "rgba(241,245,242,0.22)",
  border: "rgba(255,255,255,0.06)",
};

/* ─── Mock Data ─── */
const LEADS = [
  { id: 1, name: "Sarah Chen", title: "VP Engineering", company: "Dataflow Inc", signal: "Hiring 12 engineers", score: 92, urgency: "High", status: "SQL", revenue: "$2.4M", email: "sarah@dataflow.io", channel: "LinkedIn", activity: "Visited pricing 3x", pain: "Scaling infrastructure", stage: "Qualified" },
  { id: 2, name: "Marcus Rivera", title: "CTO", company: "NovaPay", signal: "Series B $45M raised", score: 88, urgency: "High", status: "SQL", revenue: "$1.8M", email: "marcus@novapay.com", channel: "Website", activity: "Downloaded whitepaper", pain: "Payment processing", stage: "Engaged" },
  { id: 3, name: "Emily Watson", title: "Head of Growth", company: "CloudSync", signal: "Adopted Kubernetes", score: 76, urgency: "Medium", status: "MQL", revenue: "$960K", email: "emily@cloudsync.dev", channel: "Referral", activity: "Attended webinar", pain: "Developer productivity", stage: "Enriched" },
  { id: 4, name: "James Okafor", title: "CEO", company: "FinEdge", signal: "New CTO appointed", score: 81, urgency: "High", status: "SQL", revenue: "$3.1M", email: "james@finedge.co", channel: "Outbound", activity: "Replied to email", pain: "Compliance automation", stage: "Opportunity" },
  { id: 5, name: "Priya Sharma", title: "Dir. of Ops", company: "LogiTrack", signal: "Intent: workflow automation", score: 64, urgency: "Medium", status: "MQL", revenue: "$720K", email: "priya@logitrack.io", channel: "Google Ads", activity: "Clicked 4 ads", pain: "Manual processes", stage: "Qualified" },
  { id: 6, name: "Tom Eriksson", title: "VP Sales", company: "SalesLoft EU", signal: "Hiring SDR team", score: 55, urgency: "Low", status: "Nurture", revenue: "$480K", email: "tom@salesloft.eu", channel: "Event", activity: "Scanned badge", pain: "Pipeline velocity", stage: "Signal Detected" },
  { id: 7, name: "Aisha Mohammed", title: "Product Lead", company: "HealthAI", signal: "Funding $20M Series A", score: 71, urgency: "Medium", status: "MQL", revenue: "$1.1M", email: "aisha@healthai.com", channel: "LinkedIn", activity: "Engaged with post", pain: "Data integration", stage: "Enriched" },
  { id: 8, name: "David Park", title: "CIO", company: "RetailNow", signal: "Tech stack migration", score: 47, urgency: "Low", status: "Nurture", revenue: "$340K", email: "david@retailnow.com", channel: "Cold email", activity: "Opened 2 emails", pain: "Legacy systems", stage: "Signal Detected" },
];

const SIGNALS = [
  { id: 1, type: "hiring", text: "Dataflow Inc is hiring 12 backend engineers", company: "Dataflow Inc", time: "2m ago" },
  { id: 2, type: "funding", text: "NovaPay closed $45M Series B round", company: "NovaPay", time: "18m ago" },
  { id: 3, type: "tech", text: "CloudSync adopted Kubernetes in production", company: "CloudSync", time: "1h ago" },
  { id: 4, type: "intent", text: "LogiTrack researching workflow automation tools", company: "LogiTrack", time: "2h ago" },
  { id: 5, type: "leadership", text: "FinEdge appointed new CTO from Stripe", company: "FinEdge", time: "4h ago" },
  { id: 6, type: "funding", text: "HealthAI raised $20M Series A", company: "HealthAI", time: "6h ago" },
];

const SIGNAL_COLORS = { hiring: "#06B6D4", funding: "#10B981", tech: "#F97316", intent: "#A855F7", leadership: "#EAB308" };

const PIPELINE_STAGES = [
  { label: "Signal Detected", count: 156 },
  { label: "Enriched", count: 124 },
  { label: "Qualified", count: 89 },
  { label: "Engaged", count: 54 },
  { label: "Opportunity", count: 23 },
];

const NAV_ITEMS = [
  { label: "Leads", icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  )},
  { label: "Signals", icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
  )},
  { label: "Pipeline", icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
  )},
  { label: "Analytics", icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg>
  )},
  { label: "AI Agents", icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4m-9-9h4m14 0h4m-3.3-6.7-2.8 2.8m-9.8 9.8-2.8 2.8m0-15.6 2.8 2.8m9.8 9.8 2.8 2.8"/></svg>
  )},
];

const AI_AGENTS = [
  { name: "Signal Scanner", status: "Active", color: C.accent },
  { name: "Lead Enricher", status: "Active", color: C.accent },
  { name: "Outreach Writer", status: "Idle", color: "#EAB308" },
];

/* ─── Helpers ─── */
function initials(name) {
  return name.split(" ").map((n) => n[0]).join("");
}

function urgencyColor(u) {
  if (u === "High") return "#EF4444";
  if (u === "Medium") return "#F59E0B";
  return "#6B7280";
}

function statusColor(s) {
  if (s === "SQL") return C.accent;
  if (s === "MQL") return "#3B82F6";
  return "#6B7280";
}

/* ─── Fit Score Ring ─── */
function FitScoreRing({ score }) {
  const r = 40, circ = 2 * Math.PI * r, offset = circ - (score / 100) * circ;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke={C.border} strokeWidth="8" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={C.accent} strokeWidth="8"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          transform="rotate(-90 50 50)" style={{ transition: "stroke-dashoffset 0.6s ease" }} />
        <text x="50" y="54" textAnchor="middle" fill={C.text} fontSize="22" fontWeight="700">{score}</text>
      </svg>
      <span style={{ color: C.muted }} className="text-xs">Fit Score</span>
    </div>
  );
}

/* ─── Main Page ─── */
export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState("Leads");
  const [activeTab, setActiveTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);
  const [actionLoading, setActionLoading] = useState({});
  const [actionResult, setActionResult] = useState({});

  const tabs = ["ALL", "SQL", "MQL", "NURTURE"];

  const filtered = LEADS.filter((l) => {
    const matchTab = activeTab === "ALL" || l.status.toUpperCase() === activeTab;
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.company.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  async function handleAction(key, url, body) {
    setActionLoading((p) => ({ ...p, [key]: true }));
    setActionResult((p) => ({ ...p, [key]: null }));
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      setActionResult((p) => ({ ...p, [key]: { ok: true, data } }));
    } catch (e) {
      setActionResult((p) => ({ ...p, [key]: { ok: false, error: e.message } }));
    } finally {
      setActionLoading((p) => ({ ...p, [key]: false }));
    }
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: C.bg, color: C.text, fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* ─── Sidebar ─── */}
      <aside
        className={`flex flex-col border-r transition-all duration-300 shrink-0 ${sidebarOpen ? "w-56" : "w-16"}`}
        style={{ borderColor: C.border, background: "rgba(10,15,13,0.95)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 h-14 shrink-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm" style={{ background: C.accent, color: C.bg }}>A</div>
          {sidebarOpen && <span className="font-semibold text-base tracking-tight">Autonex</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 flex flex-col gap-1 px-2 mt-2">
          {NAV_ITEMS.map((item) => (
            <button key={item.label} onClick={() => setActiveNav(item.label)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${activeNav === item.label ? "font-medium" : ""}`}
              style={{
                background: activeNav === item.label ? "rgba(16,185,129,0.12)" : "transparent",
                color: activeNav === item.label ? C.accent : C.muted,
              }}
            >
              {item.icon}
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Collapse */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="flex items-center justify-center h-12 border-t transition-colors hover:opacity-80" style={{ borderColor: C.border, color: C.muted }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4" style={{ transform: sidebarOpen ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.3s" }}>
            <path d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </aside>

      {/* ─── Main Area ─── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 h-14 shrink-0 border-b" style={{ borderColor: C.border }}>
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 shrink-0" style={{ color: C.muted }}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text" placeholder="Search leads, companies..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none text-sm flex-1 placeholder:opacity-40"
              style={{ color: C.text }}
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-medium" style={{ color: C.accent }}>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: C.accent }} />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: C.accent }} />
              </span>
              Live
            </div>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold" style={{ background: C.accentDk, color: C.bg }}>JD</div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1 flex-wrap">
            {tabs.map((t) => (
              <button key={t} onClick={() => setActiveTab(t)}
                className="px-4 py-1.5 rounded-full text-xs font-medium transition-colors"
                style={{
                  background: activeTab === t ? C.accent : "rgba(255,255,255,0.06)",
                  color: activeTab === t ? C.bg : C.muted,
                }}
              >{t}</button>
            ))}
          </div>

          {/* Lead Table */}
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: C.border, background: "rgba(255,255,255,0.02)" }}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                    {["Contact", "Signal", "Score", "Urgency", "Status", "Revenue"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{ color: C.muted }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((lead) => (
                    <tr key={lead.id} onClick={() => setSelectedLead(lead)}
                      className="cursor-pointer transition-colors"
                      style={{ borderBottom: `1px solid ${C.border}` }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(16,185,129,0.05)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0" style={{ background: "rgba(16,185,129,0.15)", color: C.accent }}>
                            {initials(lead.name)}
                          </div>
                          <div>
                            <div className="font-medium text-sm">{lead.name}</div>
                            <div className="text-xs" style={{ color: C.muted }}>{lead.title} · {lead.company}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: C.muted }}>{lead.signal}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                            <div className="h-full rounded-full" style={{ width: `${lead.score}%`, background: lead.score > 75 ? C.accent : lead.score > 50 ? "#F59E0B" : "#6B7280" }} />
                          </div>
                          <span className="text-xs font-medium" style={{ color: lead.score > 75 ? C.accent : C.muted }}>{lead.score}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: `${urgencyColor(lead.urgency)}22`, color: urgencyColor(lead.urgency) }}>
                          {lead.urgency}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: `${statusColor(lead.status)}22`, color: statusColor(lead.status) }}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">{lead.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Signal Feed */}
          <div>
            <h3 className="text-sm font-semibold mb-3">Live Signal Feed</h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {SIGNALS.map((s) => (
                <div key={s.id} className="min-w-[260px] rounded-lg border p-3 shrink-0" style={{ borderColor: C.border, background: "rgba(255,255,255,0.02)" }}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: SIGNAL_COLORS[s.type] }} />
                    <span className="text-xs font-medium" style={{ color: SIGNAL_COLORS[s.type] }}>{s.type}</span>
                    <span className="text-xs ml-auto" style={{ color: C.subtle }}>{s.time}</span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: C.muted }}>{s.text}</p>
                  <p className="text-xs font-medium mt-1">{s.company}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pipeline Distribution + AI Agent Status side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Pipeline Distribution */}
            <div className="lg:col-span-2 rounded-xl border p-4" style={{ borderColor: C.border, background: "rgba(255,255,255,0.02)" }}>
              <h3 className="text-sm font-semibold mb-4">Pipeline Distribution</h3>
              <div className="space-y-3">
                {PIPELINE_STAGES.map((s, i) => {
                  const pct = (s.count / PIPELINE_STAGES[0].count) * 100;
                  const convPct = i > 0 ? Math.round((s.count / PIPELINE_STAGES[i - 1].count) * 100) : 100;
                  return (
                    <div key={s.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span style={{ color: C.muted }}>{s.label}</span>
                        <span className="font-medium">
                          {s.count}
                          {i > 0 && <span className="ml-1" style={{ color: C.subtle }}>({convPct}%)</span>}
                        </span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${C.accent}, ${C.accentDk})` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI Agent Status */}
            <div className="rounded-xl border p-4" style={{ borderColor: C.border, background: "rgba(255,255,255,0.02)" }}>
              <h3 className="text-sm font-semibold mb-4">AI Agents</h3>
              <div className="space-y-3">
                {AI_AGENTS.map((a) => (
                  <div key={a.name} className="flex items-center gap-3 p-2.5 rounded-lg" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <span className="relative flex h-2.5 w-2.5 shrink-0">
                      {a.status === "Active" && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: a.color }} />}
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: a.color }} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">{a.name}</div>
                      <div className="text-xs" style={{ color: C.muted }}>{a.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Lead Detail Panel ─── */}
      {selectedLead && (
        <>
          {/* Overlay for mobile */}
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSelectedLead(null)} />

          <aside className="fixed right-0 top-0 h-full z-50 lg:relative lg:z-auto flex flex-col border-l overflow-y-auto w-[380px] max-w-full"
            style={{ borderColor: C.border, background: C.bg }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: C.border }}>
              <span className="text-sm font-semibold">Lead Details</span>
              <button onClick={() => setSelectedLead(null)} className="w-7 h-7 rounded flex items-center justify-center transition-colors hover:opacity-70" style={{ background: "rgba(255,255,255,0.06)", color: C.muted }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-4 space-y-5">
              {/* Avatar + Name */}
              <div className="flex flex-col items-center text-center gap-2">
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold" style={{ background: "rgba(16,185,129,0.15)", color: C.accent }}>
                  {initials(selectedLead.name)}
                </div>
                <div>
                  <div className="font-semibold">{selectedLead.name}</div>
                  <div className="text-xs" style={{ color: C.muted }}>{selectedLead.title} · {selectedLead.company}</div>
                </div>
              </div>

              {/* Score Ring */}
              <FitScoreRing score={selectedLead.score} />

              {/* Detail Grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Signal", value: selectedLead.signal },
                  { label: "Channel", value: selectedLead.channel },
                  { label: "Revenue", value: selectedLead.revenue },
                  { label: "Activity", value: selectedLead.activity },
                  { label: "Pain", value: selectedLead.pain },
                  { label: "Urgency", value: selectedLead.urgency },
                ].map((d) => (
                  <div key={d.label} className="rounded-lg p-2.5" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <div className="text-xs mb-0.5" style={{ color: C.subtle }}>{d.label}</div>
                    <div className="text-xs font-medium">{d.value}</div>
                  </div>
                ))}
              </div>

              {/* Pipeline Stage Progress */}
              <div>
                <div className="text-xs font-medium mb-2" style={{ color: C.muted }}>Pipeline Stage</div>
                <div className="flex items-center gap-1">
                  {["Signal Detected", "Enriched", "Qualified", "Engaged", "Opportunity"].map((st, i, arr) => {
                    const stageIdx = arr.indexOf(selectedLead.stage);
                    const isActive = i <= stageIdx;
                    return (
                      <div key={st} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full h-1.5 rounded-full" style={{ background: isActive ? C.accent : "rgba(255,255,255,0.08)" }} />
                        <span className="text-[9px] text-center leading-tight" style={{ color: isActive ? C.accent : C.subtle }}>
                          {st.replace("Signal Detected", "Signal").replace("Opportunity", "Opp.")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                {[
                  { key: "outreach", label: "Send AI Outreach", url: "/api/analyze", body: { leadId: selectedLead.id, name: selectedLead.name, company: selectedLead.company } },
                  { key: "hubspot", label: "Push to HubSpot", url: "/api/crm/hubspot", body: { lead: selectedLead } },
                  { key: "clay", label: "Enrich via Clay", url: "/api/enrich/clay", body: { email: selectedLead.email, company: selectedLead.company } },
                  { key: "apollo", label: "Find Contacts (Apollo)", url: "/api/contacts/apollo", body: { company: selectedLead.company } },
                ].map((action) => {
                  const loading = actionLoading[action.key];
                  const result = actionResult[action.key];
                  return (
                    <div key={action.key}>
                      <button
                        onClick={() => handleAction(action.key, action.url, action.body)}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                        style={{ background: "rgba(16,185,129,0.1)", color: C.accent, border: `1px solid rgba(16,185,129,0.2)` }}
                        onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = "rgba(16,185,129,0.2)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.1)"; }}
                      >
                        {loading && (
                          <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.3" />
                            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                          </svg>
                        )}
                        {action.label}
                      </button>
                      {result && (
                        <div className="mt-1 px-3 py-1.5 rounded text-xs" style={{ background: result.ok ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.08)", color: result.ok ? C.accent : "#EF4444" }}>
                          {result.ok ? "Success" : `Error: ${result.error}`}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
