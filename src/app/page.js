"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ───────────────────────── Intersection Observer Hook ───────────────────────── */
function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return [ref, visible];
}

/* ───────────────────────── Constants ───────────────────────── */
const NAV_LINKS = ["Platform", "Signals", "Integrations", "Pricing"];

const TRUST = [
  { name: "Clay", color: "#6366f1" },
  { name: "HubSpot", color: "#ff7a59" },
  { name: "Apollo", color: "#4f8df9" },
  { name: "Anthropic Claude", color: "#d4a574" },
];

const FEATURES = [
  {
    title: "Signal Detection",
    desc: "Real-time buying signal monitoring across job changes, funding rounds, tech adoption, and intent surges — so you never miss a warm lead.",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.348 14.652a3.75 3.75 0 010-5.304m5.304 0a3.75 3.75 0 010 5.304m-7.425 2.121a6.75 6.75 0 010-9.546m9.546 0a6.75 6.75 0 010 9.546M5.106 18.894c-3.808-3.807-3.808-9.98 0-13.788m13.788 0c3.808 3.807 3.808 9.98 0 13.788M12 12h.008v.008H12V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
      </svg>
    ),
  },
  {
    title: "AI Enrichment",
    desc: "Automated lead enrichment powered by Clay and Apollo — firmographics, technographics, and contact data assembled in seconds, not hours.",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zm8.446-7.189L18 9.75l-.259-1.035a3.375 3.375 0 00-2.456-2.456L14.25 6l1.035-.259a3.375 3.375 0 002.456-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
      </svg>
    ),
  },
  {
    title: "Smart Outreach",
    desc: "AI-generated, hyper-personalized outreach sequences that reference real signals — boosting reply rates and booking more meetings on autopilot.",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
      </svg>
    ),
  },
];

const STATS = [
  { value: "10x", label: "Pipeline Growth" },
  { value: "85%", label: "Time Saved" },
  { value: "3.2x", label: "Response Rate" },
  { value: "99.9%", label: "Uptime" },
];

const MOCK_ANALYSIS = `Company: Acme Corp
Industry: B2B SaaS · Series C · $48M ARR
Employees: 320 (+18% YoY)

Buying Signals Detected:
  ● VP of Sales hired 12 days ago (decision-maker change)
  ● Job postings for 4 SDR roles (team expansion)
  ● Evaluated Outreach.io last quarter (tool shopping)
  ● Q4 revenue up 32% (budget availability)

Recommended Action:
  → Multi-thread outreach to new VP Sales + CRO
  → Lead with ROI case study for high-growth SaaS
  → Optimal send window: Tue–Thu, 8:15 AM PT

Lead Score: 92 / 100  ■■■■■■■■■□`;

/* ───────────────────────── Page Component ───────────────────────── */
export default function Home() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [companyInput, setCompanyInput] = useState("");
  const [analysisText, setAnalysisText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);

  /* scroll progress */
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      setScrollPct(pct);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* close mobile nav on resize */
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMobileOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* AI demo typing animation */
  const runAnalysis = useCallback(() => {
    if (analyzing) return;
    setAnalyzing(true);
    setAnalysisText("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setAnalysisText(MOCK_ANALYSIS.slice(0, i));
      if (i >= MOCK_ANALYSIS.length) {
        clearInterval(id);
        setAnalyzing(false);
      }
    }, 12);
  }, [analyzing]);

  /* reveal refs */
  const [trustRef, trustVis] = useReveal();
  const [featRef, featVis] = useReveal();
  const [demoRef, demoVis] = useReveal();
  const [statsRef, statsVis] = useReveal();
  const [ctaRef, ctaVis] = useReveal();

  return (
    <>
      {/* ── Scroll progress ── */}
      <div className="scroll-progress" style={{ width: `${scrollPct}%` }} />

      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg bg-[#0A0F0D]/70 border-b border-[rgba(255,255,255,0.06)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-16">
          {/* logo */}
          <a href="#" className="flex items-center gap-2 text-xl font-bold tracking-tight" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            <span className="text-[#10B981]">&#9670;</span> Autonex
          </a>

          {/* desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                className="text-sm text-[rgba(241,245,242,0.5)] hover:text-[#F1F5F2] transition-colors"
              >
                {l}
              </a>
            ))}
          </div>

          {/* desktop CTA */}
          <a
            href="#cta"
            className="hidden md:inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#10B981] text-[#0A0F0D] hover:bg-[#059669] transition-colors"
          >
            Get Started
          </a>

          {/* hamburger */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 text-[#F1F5F2]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>

        {/* mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[rgba(255,255,255,0.06)] bg-[#0A0F0D]/95 backdrop-blur-lg px-6 pb-6 pt-4 flex flex-col gap-4 animate-fade-in">
            {NAV_LINKS.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                onClick={() => setMobileOpen(false)}
                className="text-sm text-[rgba(241,245,242,0.5)] hover:text-[#F1F5F2] transition-colors"
              >
                {l}
              </a>
            ))}
            <a
              href="#cta"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#10B981] text-[#0A0F0D] hover:bg-[#059669] transition-colors"
            >
              Get Started
            </a>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden grid-bg">
        {/* radial glow */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(16,185,129,0.08) 0%, transparent 70%)" }} />

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center py-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[rgba(255,255,255,0.06)] bg-[rgba(16,185,129,0.06)] text-xs font-medium text-[#10B981] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
            Now in Public Beta
          </div>

          <h1
            className="text-4xl sm:text-5xl md:text-7xl font-extrabold leading-[1.08] tracking-tight mb-6"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Autonomous Revenue{" "}
            <span className="bg-gradient-to-r from-[#10B981] to-[#059669] bg-clip-text text-transparent">
              Intelligence
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-[rgba(241,245,242,0.5)] mb-10 leading-relaxed">
            Autonex detects buying signals, enriches leads with AI, and launches
            personalized outreach — turning your pipeline into a self-driving
            revenue engine.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#cta"
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg text-sm font-semibold bg-[#10B981] text-[#0A0F0D] hover:bg-[#059669] transition-colors animate-pulse-glow"
            >
              Start Free Trial
            </a>
            <a
              href="#demo"
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg text-sm font-semibold border border-[rgba(255,255,255,0.06)] text-[#F1F5F2] hover:border-[#10B981]/40 hover:text-[#10B981] transition-colors"
            >
              Watch Demo
            </a>
          </div>
        </div>
      </section>

      {/* ── Trust Bar ── */}
      <section
        ref={trustRef}
        className={`py-16 border-y border-[rgba(255,255,255,0.06)] transition-all duration-700 ${trustVis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        <p className="text-center text-xs uppercase tracking-widest text-[rgba(241,245,242,0.22)] mb-8">
          Powered by
        </p>
        <div className="max-w-4xl mx-auto px-6 flex flex-wrap items-center justify-center gap-6">
          {TRUST.map((t) => (
            <div
              key={t.name}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium text-[rgba(241,245,242,0.5)]"
              style={{ borderColor: `${t.color}33` }}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: t.color }} />
              {t.name}
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section
        id="platform"
        ref={featRef}
        className={`py-24 sm:py-32 transition-all duration-700 ${featVis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-xs uppercase tracking-widest text-[#10B981] mb-3 text-center">Core Capabilities</p>
          <h2
            className="text-3xl sm:text-4xl font-bold text-center mb-4 tracking-tight"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Everything You Need to Scale Revenue
          </h2>
          <p className="text-center text-[rgba(241,245,242,0.5)] max-w-xl mx-auto mb-16">
            Three pillars of autonomous revenue generation, working together around the clock.
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="group relative rounded-2xl border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] p-8 hover:border-[#10B981]/20 transition-all duration-300"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-[#10B981]/10 flex items-center justify-center text-[#10B981] mb-5 group-hover:bg-[#10B981]/20 transition-colors">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-[rgba(241,245,242,0.5)] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI Demo Section ── */}
      <section
        id="demo"
        ref={demoRef}
        className={`py-24 sm:py-32 particle-bg grid-bg transition-all duration-700 ${demoVis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        <div className="relative z-10 max-w-3xl mx-auto px-6">
          <p className="text-xs uppercase tracking-widest text-[#10B981] mb-3 text-center">Live Preview</p>
          <h2
            className="text-3xl sm:text-4xl font-bold text-center mb-4 tracking-tight"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            See the AI in Action
          </h2>
          <p className="text-center text-[rgba(241,245,242,0.5)] max-w-lg mx-auto mb-12">
            Enter any company name and watch Autonex surface signals, score the lead, and recommend next steps.
          </p>

          <div className="rounded-2xl border border-[rgba(255,255,255,0.06)] bg-[#0A0F0D]/80 backdrop-blur-sm overflow-hidden">
            {/* terminal header */}
            <div className="flex items-center gap-2 px-5 py-3 border-b border-[rgba(255,255,255,0.06)]">
              <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
              <span className="w-3 h-3 rounded-full bg-[#28c840]" />
              <span className="ml-3 text-xs text-[rgba(241,245,242,0.22)]" style={{ fontFamily: "'Space Mono', monospace" }}>
                autonex-cli
              </span>
            </div>

            {/* input row */}
            <div className="flex flex-col sm:flex-row gap-3 p-5">
              <input
                type="text"
                placeholder="Enter a company name..."
                value={companyInput}
                onChange={(e) => setCompanyInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runAnalysis()}
                className="flex-1 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded-lg px-4 py-2.5 text-sm text-[#F1F5F2] placeholder:text-[rgba(241,245,242,0.22)] focus:outline-none focus:border-[#10B981]/40 transition-colors"
              />
              <button
                onClick={runAnalysis}
                disabled={analyzing}
                className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#10B981] text-[#0A0F0D] hover:bg-[#059669] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {analyzing ? "Analyzing..." : "Analyze Company"}
              </button>
            </div>

            {/* output */}
            {analysisText && (
              <div className="px-5 pb-5">
                <pre
                  className="text-xs sm:text-sm leading-relaxed text-[#10B981] whitespace-pre-wrap"
                  style={{ fontFamily: "'Space Mono', monospace" }}
                >
                  {analysisText}
                  {analyzing && <span className="inline-block w-2 h-4 bg-[#10B981] ml-0.5 animate-pulse" />}
                </pre>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Stats Section ── */}
      <section
        id="signals"
        ref={statsRef}
        className={`py-24 sm:py-32 border-y border-[rgba(255,255,255,0.06)] transition-all duration-700 ${statsVis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="text-center rounded-2xl border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] py-10 px-4"
            >
              <p className="text-3xl sm:text-4xl font-extrabold text-[#10B981] mb-1">{s.value}</p>
              <p className="text-sm text-[rgba(241,245,242,0.5)]">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section
        id="cta"
        ref={ctaRef}
        className={`py-24 sm:py-32 transition-all duration-700 ${ctaVis ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2
            className="text-3xl sm:text-5xl font-bold tracking-tight mb-6"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Ready to Automate{" "}
            <span className="bg-gradient-to-r from-[#10B981] to-[#059669] bg-clip-text text-transparent">
              Your Revenue?
            </span>
          </h2>
          <p className="text-[rgba(241,245,242,0.5)] max-w-lg mx-auto mb-10 leading-relaxed">
            Join hundreds of B2B teams using Autonex to find, enrich, and engage
            high-intent buyers on autopilot.
          </p>
          <a
            href="#"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg text-base font-semibold bg-[#10B981] text-[#0A0F0D] hover:bg-[#059669] transition-colors animate-pulse-glow"
          >
            Start Free Trial
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
          </a>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[rgba(255,255,255,0.06)] py-16">
        <div className="max-w-6xl mx-auto px-6 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* brand */}
          <div>
            <p className="text-lg font-bold mb-3" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              <span className="text-[#10B981]">&#9670;</span> Autonex
            </p>
            <p className="text-sm text-[rgba(241,245,242,0.5)] leading-relaxed">
              Autonomous revenue intelligence for modern B2B teams.
            </p>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs uppercase tracking-widest text-[rgba(241,245,242,0.22)] mb-4">Product</p>
            <ul className="space-y-2">
              {["Signal Detection", "AI Enrichment", "Smart Outreach", "Integrations"].map((l) => (
                <li key={l}><a href="#" className="text-sm text-[rgba(241,245,242,0.5)] hover:text-[#F1F5F2] transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="text-xs uppercase tracking-widest text-[rgba(241,245,242,0.22)] mb-4">Company</p>
            <ul className="space-y-2">
              {["About", "Blog", "Careers", "Contact"].map((l) => (
                <li key={l}><a href="#" className="text-sm text-[rgba(241,245,242,0.5)] hover:text-[#F1F5F2] transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <p className="text-xs uppercase tracking-widest text-[rgba(241,245,242,0.22)] mb-4">Resources</p>
            <ul className="space-y-2">
              {["Documentation", "API Reference", "Changelog", "Status"].map((l) => (
                <li key={l}><a href="#" className="text-sm text-[rgba(241,245,242,0.5)] hover:text-[#F1F5F2] transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 mt-12 pt-8 border-t border-[rgba(255,255,255,0.06)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[rgba(241,245,242,0.22)]">&copy; {new Date().getFullYear()} Autonex. All rights reserved.</p>
          <div className="flex gap-6">
            {["Privacy", "Terms", "Security"].map((l) => (
              <a key={l} href="#" className="text-xs text-[rgba(241,245,242,0.22)] hover:text-[#F1F5F2] transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}
