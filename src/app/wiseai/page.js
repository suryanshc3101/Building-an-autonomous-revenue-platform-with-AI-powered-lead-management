"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";

/* ─────────────── Workflow definitions (client-side mirror) ─────────────── */
const WORKFLOWS = [
  { id: "icp-builder", name: "ICP Builder", icon: "target", description: "Define your Ideal Customer Profile", color: "#10B981", placeholder: "Describe your product and current best customers..." },
  { id: "account-discovery", name: "Account Discovery", icon: "building", description: "Find high-fit target accounts", color: "#6366F1", placeholder: "Describe your ICP or paste criteria to find matching accounts..." },
  { id: "contact-finder", name: "Contact Finder", icon: "users", description: "Identify decision-makers & champions", color: "#F59E0B", placeholder: "Enter a company name or domain to find contacts..." },
  { id: "data-enrichment", name: "Data Enrichment", icon: "database", description: "Enrich leads with comprehensive data", color: "#EC4899", placeholder: "Paste a company domain or contact info to enrich..." },
  { id: "ai-outreach", name: "AI Outreach", icon: "mail", description: "Generate personalized outreach sequences", color: "#14B8A6", placeholder: "Enter a contact name and company for personalized outreach..." },
  { id: "crm-sync", name: "CRM Sync", icon: "refresh", description: "Analyze and optimize your pipeline", color: "#8B5CF6", placeholder: "Describe what you'd like to analyze or sync..." },
];

/* ─────────────── Icons ─────────────── */
function WfIcon({ type, className = "w-5 h-5" }) {
  const p = { className, fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 1.5 };
  switch (type) {
    case "target": return <svg {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></svg>;
    case "building": return <svg {...p}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" /></svg>;
    case "users": return <svg {...p}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>;
    case "database": return <svg {...p}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" /></svg>;
    case "mail": return <svg {...p}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>;
    case "refresh": return <svg {...p}><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M20.016 4.66v4.993" /></svg>;
    default: return null;
  }
}

/* ─────────────── Markdown-lite renderer ─────────────── */
function RenderMarkdown({ text }) {
  if (!text) return null;
  const lines = text.split("\n");
  return (
    <div className="space-y-1 leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith("# ")) return <h1 key={i} className="text-xl font-bold text-text mt-4 mb-2">{line.slice(2)}</h1>;
        if (line.startsWith("## ")) return <h2 key={i} className="text-lg font-semibold text-text mt-3 mb-1">{line.slice(3)}</h2>;
        if (line.startsWith("### ")) return <h3 key={i} className="text-base font-semibold text-accent mt-2 mb-1">{line.slice(4)}</h3>;
        if (line.startsWith("---")) return <hr key={i} className="border-border my-3" />;
        if (line.startsWith("```")) return <div key={i} className="font-mono text-xs text-muted" />;
        if (line.startsWith("| ")) {
          const cells = line.split("|").filter(Boolean).map(c => c.trim());
          if (cells.every(c => /^[-:]+$/.test(c))) return null;
          return (
            <div key={i} className="grid gap-4 font-mono text-sm" style={{ gridTemplateColumns: `repeat(${cells.length}, 1fr)` }}>
              {cells.map((c, j) => <span key={j} className={j === 0 ? "text-accent font-semibold" : "text-text"}>{c}</span>)}
            </div>
          );
        }
        if (/^\d+\.\s/.test(line)) return <p key={i} className="text-text/80 pl-4">{line}</p>;
        if (line.startsWith("- ") || line.startsWith("  -")) return <p key={i} className="text-text/80 pl-4">{line}</p>;
        if (line.trim() === "") return <div key={i} className="h-1" />;
        // Bold
        const formatted = line.replace(/\*\*(.+?)\*\*/g, '<strong class="text-text font-semibold">$1</strong>');
        return <p key={i} className="text-text/80" dangerouslySetInnerHTML={{ __html: formatted }} />;
      })}
    </div>
  );
}

/* ─────────────── Main Page Component ─────────────── */
export default function WiseAI() {
  const [activeWf, setActiveWf] = useState(WORKFLOWS[0]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState({});
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [progress, setProgress] = useState([]); // tool use progress
  const abortRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const messages = conversations[activeWf.id] || [];

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, progress]);

  // Focus input on workflow change
  useEffect(() => {
    inputRef.current?.focus();
  }, [activeWf]);

  const switchWorkflow = (wf) => {
    setActiveWf(wf);
    setProgress([]);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const stopStreaming = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setStreaming(false);
    setProgress([]);
  }, []);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || streaming) return;

    const wfId = activeWf.id;
    const userMsg = { role: "user", content: text };
    const prev = conversations[wfId] || [];
    const updated = [...prev, userMsg];

    setConversations((c) => ({ ...c, [wfId]: updated }));
    setInput("");
    setStreaming(true);
    setProgress([]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/wiseai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workflowId: wfId, messages: updated }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "text") {
              assistantText += data.text;
              setConversations((c) => ({
                ...c,
                [wfId]: [...updated, { role: "assistant", content: assistantText }],
              }));
            } else if (data.type === "tool_start") {
              setProgress((p) => [...p, { type: "tool", name: data.tool, status: "running" }]);
            } else if (data.type === "search_result") {
              setProgress((p) =>
                p.map((item) =>
                  item.status === "running" ? { ...item, status: "done" } : item
                )
              );
            } else if (data.type === "error") {
              assistantText += `\n\n⚠️ Error: ${data.error}`;
              setConversations((c) => ({
                ...c,
                [wfId]: [...updated, { role: "assistant", content: assistantText }],
              }));
            } else if (data.type === "done") {
              break;
            }
          } catch {}
        }
      }

      if (!assistantText) {
        setConversations((c) => ({
          ...c,
          [wfId]: [...updated, { role: "assistant", content: "No response generated. Please try again." }],
        }));
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setConversations((c) => ({
          ...c,
          [wfId]: [...(conversations[wfId] || []), userMsg, { role: "assistant", content: `⚠️ Error: ${err.message}` }],
        }));
      }
    } finally {
      setStreaming(false);
      setProgress([]);
      abortRef.current = null;
    }
  }, [input, streaming, activeWf, conversations]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearConversation = () => {
    setConversations((c) => ({ ...c, [activeWf.id]: [] }));
    setProgress([]);
  };

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      {/* ─── Sidebar ─── */}
      <aside
        className={`${
          sidebarOpen ? "w-72" : "w-16"
        } flex-shrink-0 border-r border-border bg-[#080C0A] flex flex-col transition-all duration-300 ease-in-out
        ${sidebarOpen ? "max-md:absolute max-md:inset-y-0 max-md:left-0 max-md:z-40" : ""}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-border">
          {sidebarOpen && (
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span className="text-accent">&#9670;</span> WiseAI
            </Link>
          )}
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-muted"
            aria-label="Toggle sidebar"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              {sidebarOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 4.5l7.5 7.5-7.5 7.5m-6-15l7.5 7.5-7.5 7.5" />
              )}
            </svg>
          </button>
        </div>

        {/* Workflow nav */}
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {sidebarOpen && (
            <p className="text-[10px] font-semibold uppercase tracking-widest text-subtle px-3 mb-2">
              Agent Workflows
            </p>
          )}
          {WORKFLOWS.map((wf) => {
            const isActive = wf.id === activeWf.id;
            const hasMessages = (conversations[wf.id] || []).length > 0;
            return (
              <button
                key={wf.id}
                onClick={() => switchWorkflow(wf)}
                className={`w-full flex items-center gap-3 rounded-lg transition-all duration-150 ${
                  sidebarOpen ? "px-3 py-2.5" : "px-0 py-2.5 justify-center"
                } ${
                  isActive
                    ? "bg-white/[0.06] text-text"
                    : "text-muted hover:bg-white/[0.03] hover:text-text"
                }`}
                title={wf.name}
              >
                <span
                  className="flex-shrink-0"
                  style={{ color: isActive ? wf.color : undefined }}
                >
                  <WfIcon type={wf.icon} />
                </span>
                {sidebarOpen && (
                  <div className="text-left min-w-0">
                    <div className="text-sm font-medium truncate flex items-center gap-2">
                      {wf.name}
                      {hasMessages && (
                        <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                      )}
                    </div>
                    <div className="text-xs text-subtle truncate">{wf.description}</div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Back to Autonex */}
        {sidebarOpen && (
          <div className="border-t border-border p-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-xs text-subtle hover:text-muted transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
              </svg>
              Back to Dashboard
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ─── Main Content ─── */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center justify-between px-4 md:px-6 h-14 border-b border-border bg-[#080C0A]/80 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((o) => !o)}
              className="md:hidden p-1.5 rounded-lg hover:bg-white/5 text-muted"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activeWf.color }} />
              <h1 className="text-sm font-semibold">{activeWf.name}</h1>
              <span className="text-xs text-subtle hidden sm:inline">— {activeWf.description}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {messages.length > 0 && (
              <button
                onClick={clearConversation}
                className="text-xs text-subtle hover:text-muted transition-colors px-2 py-1 rounded hover:bg-white/5"
              >
                Clear
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
              </span>
              <span className="text-xs text-accent font-medium hidden sm:inline">AI Ready</span>
            </div>
          </div>
        </header>

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 space-y-6">
            {/* Empty state */}
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                  style={{ backgroundColor: `${activeWf.color}15`, color: activeWf.color }}
                >
                  <WfIcon type={activeWf.icon} className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2">{activeWf.name}</h2>
                <p className="text-muted max-w-md mb-8">{activeWf.description}</p>
                {/* Quick start prompts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg w-full">
                  {getQuickStarts(activeWf.id).map((qs, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setInput(qs);
                        inputRef.current?.focus();
                      }}
                      className="text-left text-sm px-4 py-3 rounded-xl border border-border hover:border-white/10 hover:bg-white/[0.02] transition-all text-muted hover:text-text"
                    >
                      {qs}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-5 py-4 ${
                    msg.role === "user"
                      ? "bg-accent/10 border border-accent/20 text-text"
                      : "bg-white/[0.03] border border-border text-text"
                  }`}
                >
                  {msg.role === "user" ? (
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <div className="text-sm">
                      <RenderMarkdown text={msg.content} />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Progress indicators */}
            {progress.length > 0 && (
              <div className="flex justify-start">
                <div className="bg-white/[0.03] border border-border rounded-2xl px-5 py-3 space-y-2">
                  {progress.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      {p.status === "running" ? (
                        <svg className="w-4 h-4 animate-spin text-accent" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      <span className="text-muted">
                        {p.name === "web_search" ? "Searching the web..." : `Using ${p.name}...`}
                      </span>
                      {p.status === "done" && <span className="text-xs text-subtle">done</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Streaming indicator */}
            {streaming && progress.length === 0 && messages[messages.length - 1]?.role !== "assistant" && (
              <div className="flex justify-start">
                <div className="bg-white/[0.03] border border-border rounded-2xl px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <span className="text-sm text-muted">Thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input area */}
        <div className="border-t border-border bg-[#080C0A]/80 backdrop-blur-sm p-4 flex-shrink-0">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-end gap-3 bg-white/[0.03] border border-border rounded-2xl px-4 py-3 focus-within:border-accent/30 transition-colors">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={activeWf.placeholder}
                rows={1}
                className="flex-1 bg-transparent resize-none text-sm text-text placeholder:text-subtle focus:outline-none min-h-[24px] max-h-[160px]"
                style={{ height: "auto", overflow: "hidden" }}
                onInput={(e) => {
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
                }}
                disabled={streaming}
              />
              {streaming ? (
                <button
                  onClick={stopStreaming}
                  className="flex-shrink-0 p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors"
                  title="Stop generating"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={sendMessage}
                  disabled={!input.trim()}
                  className={`flex-shrink-0 p-2 rounded-xl transition-colors ${
                    input.trim()
                      ? "bg-accent text-bg hover:bg-accent-dark"
                      : "bg-white/5 text-subtle cursor-not-allowed"
                  }`}
                  title="Send message"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </button>
              )}
            </div>
            <p className="text-[10px] text-subtle text-center mt-2">
              WiseAI uses Claude with web search{" "}
              {process.env.NEXT_PUBLIC_CLAY_ENABLED === "true" && "and Clay enrichment "}
              to provide real-time sales intelligence. Results should be verified.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ─────────────── Quick start prompts per workflow ─────────────── */
function getQuickStarts(id) {
  const map = {
    "icp-builder": [
      "We sell a sales engagement platform to mid-market SaaS companies",
      "Help me define an ICP for a cybersecurity product targeting finance",
      "Our best customers are Series B startups with 50-200 employees",
      "Build an ICP for an AI developer tools company",
    ],
    "account-discovery": [
      "Find B2B SaaS companies with 100-500 employees that recently raised Series B",
      "Discover fintech startups in NYC hiring for sales roles",
      "Find companies using Salesforce that are evaluating new tools",
      "Show me fast-growing healthcare SaaS companies",
    ],
    "contact-finder": [
      "Find decision-makers at Ramp for a sales tool pitch",
      "Who are the RevOps leaders at Notion?",
      "Find the VP of Sales and CRO at Vanta",
      "Map the buying committee at Lattice for an HR tech sale",
    ],
    "data-enrichment": [
      "Enrich ramp.com — give me everything",
      "What's the tech stack and recent funding for notion.so?",
      "Full enrichment on drata.com including hiring signals",
      "Research vanta.com — funding, headcount, buying signals",
    ],
    "ai-outreach": [
      "Write an outreach sequence for a VP of Sales at a SaaS company",
      "Create a cold email to a CRO who just posted about pipeline challenges",
      "Generate a multi-touch sequence for Sarah Chen, VP RevOps at Ramp",
      "Write a LinkedIn + email sequence for a newly hired VP of Engineering",
    ],
    "crm-sync": [
      "Analyze my pipeline — I have 45 deals worth $1.2M",
      "Help me identify at-risk deals and next actions",
      "Score these 10 accounts and prioritize my outreach",
      "What's wrong with my stage conversion rates?",
    ],
  };
  return map[id] || [];
}
