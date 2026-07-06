import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "motion/react";
import {
  ArrowRight, Check, ChevronDown, Menu, X, Star,
  Sparkles, Zap, BarChart3, Globe, Download, Shield,
  MousePointer2, Brain, Layers, MoveRight, Users, TrendingUp,
  LayoutDashboard, FileText, Settings, LogOut
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid
} from "recharts";
import FormCraftLogo from "../components/FormCraftLogo";

/* ─── reveal wrapper ─── */
function Reveal({
  children, delay = 0, className = "", y = 24
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.55, delay, ease: [0.25, 1, 0.35, 1] }}
      className={className}>
      {children}
    </motion.div>
  );
}

/* ─── data ─── */
const weekData = [
  { d: "Jun 4", v: 0 }, { d: "Jun 9", v: 0 }, { d: "Jun 14", v: 0 },
  { d: "Jun 19", v: 0 }, { d: "Jun 24", v: 0 }, { d: "Jun 29", v: 0 }, { d: "Jun 30", v: 4 }, { d: "Jul", v: 0 },
];

const barData = [
  { n: "Contact", r: 94 }, { n: "Survey", r: 73 }, { n: "Feedback", r: 88 },
  { n: "Order", r: 62 }, { n: "Register", r: 84 },
];

const features = [
  { icon: MousePointer2, title: "Drag & Drop Builder", body: "Arrange fields, sections, and logic visually. What you see is what your respondents get.", color: "#7C3AED" },
  { icon: Brain, title: "AI Form Generation", body: "Describe your form in plain English and watch it appear — fields, logic, and validation included.", color: "#059669" },
  { icon: BarChart3, title: "Live Analytics", body: "Track completions, drop-offs, and response trends the moment submissions arrive.", color: "#D97706" },
  { icon: Globe, title: "Instant Sharing", body: "Publish with one click. Share a link, or embed on your site.", color: "#2563EB" },
  { icon: Download, title: "CSV Export", body: "Download every response as a spreadsheet-ready CSV, filtered exactly how you need it.", color: "#DB2777" },
  { icon: Shield, title: "Free to start", body: "Begin with up to 3 forms and 100 responses per month — no credit card required.", color: "#7C3AED" },
];

const steps = [
  { n: "1", title: "Build your form", body: "Use drag-and-drop or describe what you need to AI. Your form is ready in seconds.", icon: MousePointer2 },
  { n: "2", title: "Share it anywhere", body: "Copy a link, or embed it. Works beautifully on every device.", icon: Globe },
  { n: "3", title: "Act on the data", body: "View live analytics, spot patterns, and export responses — all from one dashboard.", icon: BarChart3 },
];

const testimonials = [
  { name: "Priya Sharma", role: "Product Lead, Nudge.ai", text: "FormCraft replaced Typeform for us entirely. The AI generation saves our team two hours every sprint.", stars: 5, initials: "PS" },
  { name: "Marcus Webb", role: "Founder, Loopline", text: "We built a full onboarding survey in one afternoon. Conditional logic, live analytics — it just works.", stars: 5, initials: "MW" },
  { name: "Sofia Andrade", role: "Growth, Parcela", text: "Completion rates went from 54% to 81% after we switched. The drop-off analysis told us exactly what to fix.", stars: 5, initials: "SA" },
];

const logos = ["Stripe", "Notion", "Linear", "Vercel", "Figma", "Loom", "Intercom"];

const comparison = [
  { feat: "Drag & drop builder", fc: true, tf: true, gf: true },
  { feat: "AI form generation", fc: true, tf: false, gf: false },
  { feat: "Real-time analytics", fc: true, tf: true, gf: false },
  { feat: "Drop-off analysis", fc: true, tf: false, gf: false },
  { feat: "CSV export", fc: true, tf: true, gf: true },
  { feat: "Custom thank-you page", fc: true, tf: true, gf: false },
  { feat: "Free tier — always", fc: true, tf: false, gf: true },
];

/* ─── pill badge ─── */
function Pill({ children, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${className}`}>
      {children}
    </span>
  );
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  // AI animation state
  const [aiState, setAiState] = useState("idle");
  const [promptText, setPromptText] = useState("");
  const fullPrompt = "Create a customer satisfaction survey for a SaaS product";

  useEffect(() => {
    let isCancelled = false;
    const runAnimation = async () => {
      while (!isCancelled) {
        setAiState("typing");
        setPromptText("");
        for (let i = 0; i <= fullPrompt.length; i++) {
          if (isCancelled) return;
          setPromptText(fullPrompt.substring(0, i));
          await new Promise(r => setTimeout(r, 40));
        }
        setAiState("loading");
        await new Promise(r => setTimeout(r, 1500));
        if (isCancelled) return;
        setAiState("done");
        await new Promise(r => setTimeout(r, 5000));
      }
    };
    runAnimation();
    return () => { isCancelled = true; };
  }, []);


  return (
    <div className="bg-white text-slate-900" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ══ NAV ══ */}
      <header className="sticky top-0 z-50 bg-white/90 border-b border-slate-200" style={{ backdropFilter: "blur(16px)" }}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* logo */}
          <Link to="/" className="flex items-center gap-2">
            <FormCraftLogo size={36} />
            <span className="font-bold text-base tracking-tight" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>FormCraft</span>
          </Link>

          {/* desktop nav */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-500">
            {["Features", "How it works", "Pricing"].map(l => (
              <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`} className="hover:text-slate-900 transition-colors">{l}</a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">Log in</Link>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link to="/register" className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg bg-slate-900 text-white">
                Get started free <ArrowRight size={13} />
              </Link>
            </motion.div>
          </div>

          <button className="md:hidden p-1.5 text-slate-500" onClick={() => setMenuOpen(o => !o)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
            className="md:hidden px-6 pb-5 pt-2 border-t border-slate-200 flex flex-col gap-3">
            {["Features", "How it works", "Pricing"].map(l => (
              <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`} onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-500 py-1">{l}</a>
            ))}
            <Link to="/login" className="text-sm font-medium text-slate-500 py-1" onClick={() => setMenuOpen(false)}>Log in</Link>
            <Link to="/register" className="text-sm font-semibold px-4 py-2.5 rounded-lg bg-slate-900 text-white text-center" onClick={() => setMenuOpen(false)}>Get started free</Link>
          </motion.div>
        )}
      </header>

      {/* ══ HERO ══ */}
      <section className="relative pt-24 pb-20 px-6 overflow-hidden">
        {/* very subtle grid */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: "linear-gradient(#E8E8E8 1px,transparent 1px),linear-gradient(90deg,#E8E8E8 1px,transparent 1px)",
          backgroundSize: "48px 48px", opacity: 0.4
        }} />
        {/* soft purple wash at top */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse,rgba(124,58,237,0.07) 0%,transparent 70%)", filter: "blur(1px)" }} />

        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Pill className="border-violet-200 bg-violet-50 text-violet-700 mb-7">
              <Sparkles size={11} />
              AI-powered · now available
            </Pill>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08 }}
            className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.06] mb-6"
            style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
            Beautiful forms<br />people actually{" "}
            <span className="relative inline-block">
              complete
              <svg className="absolute -bottom-1 left-0 w-full" height="6" viewBox="0 0 200 6" fill="none">
                <motion.path d="M0 5 Q100 0 200 5" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.6 }} />
              </svg>
            </span>
            .
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.18 }}
            className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Build forms with drag-and-drop or describe them to AI. Collect responses, see where people drop off, and export to CSV — all from one clean dashboard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.28 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <Link to="/register" className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-slate-900 text-white font-bold text-sm">
                Start for free
                <ArrowRight size={15} />
              </Link>
            </motion.div>
            <a href="#how-it-works" className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
              See how it works <ChevronDown size={14} />
            </a>
          </motion.div>

          {/* quick stats */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-wrap justify-center gap-x-10 gap-y-4">
            {[["12,000+", "forms created"], ["4.2M+", "responses collected"], ["< 30s", "avg creation time"]].map(([v, l]) => (
              <div key={l} className="text-center">
                <div className="text-2xl font-extrabold" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>{v}</div>
                <div className="text-xs text-slate-500 mt-0.5">{l}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── dashboard preview ── */}
        <Reveal className="max-w-5xl mx-auto mt-20" delay={0.15} y={40}>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xl shadow-black/5 overflow-hidden">
            {/* window bar */}
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-slate-200 bg-[#FAFAFA]">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <div className="flex-1 mx-4">
                <div className="mx-auto max-w-[240px] rounded-md px-3 py-0.5 text-xs text-center bg-white border border-slate-200 text-slate-500">
                  formcraft.io/dashboard
                </div>
              </div>
            </div>

            {/* mock UI */}
            <div className="grid md:grid-cols-[220px_1fr] min-h-[380px]">
              {/* sidebar */}
              <div className="hidden md:flex flex-col border-r border-slate-200 bg-white">
                <div className="p-4 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4 px-3">Main Menu</p>
                  {[
                    { name: "Dashboard", active: false, icon: LayoutDashboard },
                    { name: "My Forms", active: false, icon: FileText },
                    { name: "Analytics", active: true, icon: BarChart3 },
                    { name: "Settings", active: false, icon: Settings },
                  ].map(f => (
                    <div key={f.name} className="flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 cursor-default"
                      style={{ background: f.active ? "#F9FAFB" : "transparent" }}>
                      <f.icon className="w-4 h-4" style={{ color: f.active ? "#4F46E5" : "#94A3B8" }} />
                      <span className="text-sm font-medium" style={{ color: f.active ? "#1E293B" : "#64748B" }}>{f.name}</span>
                    </div>
                  ))}
                </div>
                
                <div className="p-4 border-t border-slate-100">
                  <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-bold text-slate-700">Upgrade to Pro</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">Unlock unlimited forms, advanced analytics & more.</p>
                    <button className="w-full py-2 bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md">
                      Manage Subscription
                    </button>
                  </div>
                </div>
              </div>

              {/* main */}
              <div className="p-6 bg-[#FAFAFA]">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 h-full shadow-sm flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className="font-bold text-base" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>Response Trend</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Last 30 days</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]" />
                      <span className="text-xs text-slate-500 font-medium">Responses</span>
                    </div>
                  </div>

                  <ResponsiveContainer width="100%" height="100%" minHeight={200}>
                    <AreaChart data={weekData}>
                      <defs>
                        <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="d" tick={{ fontSize: 11, fill: "#64748b", fontWeight: 500 }} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} domain={[0, 4]} tickCount={5} />
                      <Tooltip contentStyle={{ background: "#fff", border: "1px solid #E8E8E8", borderRadius: 8, fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} />
                      <Area type="monotone" dataKey="v" stroke="#6366f1" strokeWidth={2.5} fill="url(#wg)" name="Responses" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>



      {/* ══ HOW IT WORKS ══ */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center mb-16">
            <Pill className="border-slate-200 bg-slate-50 text-slate-500 mb-5">How it works</Pill>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
              Up and running<br />in three steps.
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.1}>
                <div className="relative p-7 rounded-2xl border border-slate-200 bg-white hover:shadow-lg hover:shadow-black/5 transition-shadow duration-300">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-bold"
                      style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>{s.n}</div>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                  <s.icon size={20} className="mb-4 text-violet-600" />
                  <h3 className="font-bold text-base mb-2" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>{s.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES ══ */}
      <section id="features" className="py-24 px-6 bg-[#FAFAFA]">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center mb-16">
            <Pill className="border-slate-200 bg-white text-slate-500 mb-5">
              <Zap size={11} /> Everything you need
            </Pill>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
              One tool. Every form.
            </h2>
            <p className="text-base text-slate-500 mt-4 max-w-lg mx-auto">
              FormCraft handles the build, the sharing, and the analysis — so you can focus on what you do with the responses.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.06}>
                <motion.div whileHover={{ y: -4 }}
                  className="p-6 rounded-2xl border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-lg hover:shadow-black/5 cursor-default">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: f.color + "14" }}>
                    <f.icon size={18} style={{ color: f.color }} />
                  </div>
                  <h3 className="font-bold text-sm mb-1.5" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.body}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══ AI SECTION ══ */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-14 items-center">
          <Reveal>
            <Pill className="border-emerald-200 bg-emerald-50 text-emerald-700 mb-6">
              <Brain size={11} /> AI generation
            </Pill>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
              Describe it.<br />Done in seconds.
            </h2>
            <p className="text-base text-slate-500 mb-7 leading-relaxed">
              Type what you want your form to collect. FormCraft writes the fields, sets up conditional logic, and adds validation — you just review and publish.
            </p>
            <ul className="space-y-3 mb-8">
              {[
                "Fields, logic & validation — all auto-configured",
                "Fully editable in the drag-and-drop builder after",
                "Unlimited AI generations on the Pro plan",
              ].map(t => (
                <li key={t} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5 w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <Check size={10} className="text-emerald-600" />
                  </div>
                  <span className="text-slate-500">{t}</span>
                </li>
              ))}
            </ul>
            <Link to="/register" className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:gap-2.5 transition-all">
              Try it for free <MoveRight size={15} />
            </Link>
          </Reveal>

          {/* AI card */}
          <Reveal delay={0.12} y={32}>
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xl shadow-black/5 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 bg-[#FAFAFA] flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">AI Form Builder</span>
                <span className={`flex items-center gap-1.5 text-xs font-semibold ${aiState === "typing" ? "text-amber-500" : aiState === "loading" ? "text-amber-500" : "text-emerald-600"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${aiState === "typing" ? "bg-amber-400" : aiState === "loading" ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
                  {aiState === "typing" ? "Waiting..." : aiState === "loading" ? "Generating..." : "Ready"}
                </span>
              </div>
              <div className="p-5 min-h-[300px] flex flex-col justify-start">
                <p className="text-xs font-semibold text-slate-500 mb-2">Your prompt</p>
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-sm text-indigo-900 mb-5 leading-relaxed min-h-[46px] flex items-center relative">
                  {promptText}
                  {aiState === "typing" && <span className="w-1.5 h-4 bg-indigo-400 ml-0.5 animate-pulse rounded-full" />}
                </div>
                
                {aiState === "loading" && (
                  <div className="flex flex-col items-center justify-center py-10 opacity-70 flex-1">
                    <Sparkles className="w-6 h-6 text-indigo-500 animate-bounce mb-3" />
                    <span className="text-xs font-medium text-slate-500">AI is building your form...</span>
                  </div>
                )}

                {aiState === "done" && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <p className="text-xs font-semibold text-slate-500 mb-3">Generated fields</p>
                    <div className="space-y-2 mb-4">
                      {[
                        ["Full Name", "Text"],
                        ["Email address", "Email"],
                        ["Company size", "Dropdown"],
                        ["Satisfaction score", "Rating 1–5"],
                        ["Would you recommend us?", "Yes / No"],
                        ["Additional comments", "Long text"],
                      ].map(([name, type], idx) => (
                        <motion.div key={name}
                          initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-200 bg-[#FAFAFA] text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className="w-4 h-4 rounded bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[9px]">{idx + 1}</span>
                            <span className="font-medium text-slate-700">{name}</span>
                          </div>
                          <span className="text-slate-400">{type}</span>
                        </motion.div>
                      ))}
                    </div>
                    <button className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5">
                      Use this form <ArrowRight size={14} />
                    </button>
                  </motion.div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ ANALYTICS ══ */}
      <section id="analytics" className="py-24 px-6 bg-[#FAFAFA]">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-14 items-center">
          {/* chart card */}
          <Reveal y={32}>
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xl shadow-black/5 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 bg-[#FAFAFA] flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>Completion by form</p>
                  <p className="text-xs text-slate-500">Last 30 days</p>
                </div>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <TrendingUp size={11} /> +34%
                </span>
              </div>
              <div className="p-5">
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={barData} barSize={30}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="n" tick={{ fontSize: 11, fill: "#9B9B9B" }} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: "#fff", border: "1px solid #E8E8E8", borderRadius: 8, fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}
                      formatter={(v) => [`${v}%`, "Completion"]}
                    />
                    <Bar dataKey="r" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {[["4.2M", "Responses", "#6366f1"], ["79%", "Avg completion", "#059669"], ["2.8s", "Avg time", "#0D0D0D"]].map(([v, l, c]) => (
                    <div key={l} className="text-center p-3 rounded-xl border border-slate-200">
                      <div className="font-extrabold text-sm" style={{ color: c, fontFamily: "'Bricolage Grotesque',sans-serif" }}>{v}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <Pill className="border-amber-200 bg-amber-50 text-amber-700 mb-6">
              <BarChart3 size={11} /> Analytics dashboard
            </Pill>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
              Know where people<br />drop off — and why.
            </h2>
            <p className="text-base text-slate-500 mb-6 leading-relaxed">
              FormCraft shows you completion rates and response trends in real time — so you can optimise forms with evidence, not guesswork.
            </p>
            <ul className="space-y-3">
              {["Live response stream as submissions arrive", "One-click CSV export"].map(t => (
                <li key={t} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5 w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <Check size={10} className="text-amber-600" />
                  </div>
                  <span className="text-slate-500">{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ══ TESTIMONIALS ══ */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center mb-14">
            <h2 className="text-4xl font-extrabold tracking-tight" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
              Teams love FormCraft
            </h2>
            <p className="text-base text-slate-500 mt-3">Real people. Real outcomes.</p>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.09}>
                <motion.div whileHover={{ y: -4 }}
                  className="rounded-2xl border border-slate-200 bg-white p-6 h-full flex flex-col shadow-sm hover:shadow-md hover:shadow-black/5 transition-shadow duration-300">
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: t.stars }).map((_, s) => (
                      <Star key={s} size={13} fill="#F59E0B" style={{ color: "#F59E0B" }} />
                    ))}
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed flex-1 mb-5">&ldquo;{t.text}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {t.initials}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>{t.name}</p>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>



      {/* ══ PRICING ══ */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <Reveal className="text-center mb-12">
            <h2 className="text-4xl font-extrabold tracking-tight mb-3" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
              Simple pricing
            </h2>
            <p className="text-base text-slate-500 mb-7">No surprises. Start free, upgrade when you&apos;re ready.</p>

          </Reveal>

          <div className="grid sm:grid-cols-2 gap-5">
            {/* Free */}
            <Reveal>
              <div className="rounded-2xl border border-slate-200 bg-white p-7 flex flex-col h-full shadow-sm">
                <div className="mb-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Free</p>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-5xl font-extrabold" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>$0</span>
                    <span className="text-sm text-slate-500">/ month</span>
                  </div>
                  <p className="text-xs text-slate-500">For individuals getting started.</p>
                </div>
                <ul className="space-y-2.5 flex-1 mb-7">
                  {["Up to 3 Forms", "100 Responses / month", "Basic Analytics", "Standard Support"].map(f => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <Check size={14} className="text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-500">{f}</span>
                    </li>
                  ))}
                </ul>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/register"
                    className="block text-center py-2.5 rounded-xl font-semibold text-sm border border-slate-200 hover:bg-[#FAFAFA] transition-colors">
                    Get Started Free
                  </Link>
                </motion.div>
              </div>
            </Reveal>

            {/* Pro */}
            <Reveal delay={0.1}>
              <div className="rounded-2xl border-2 border-indigo-500 bg-white p-7 flex flex-col h-full shadow-lg shadow-indigo-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 px-3 py-1 text-xs font-bold bg-indigo-500 text-white rounded-bl-xl">
                  Most popular
                </div>
                <div className="mb-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-2">Pro</p>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-5xl font-extrabold" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>$12</span>
                    <span className="text-sm text-slate-500">/ month</span>
                  </div>
                  <p className="text-xs text-slate-500">For professionals and growing teams.</p>
                </div>
                <ul className="space-y-2.5 flex-1 mb-7">
                  {["Unlimited Forms", "Unlimited Responses", "Advanced Analytics", "Priority Support", "AI Form Generation", "CSV Data Export"].map(f => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <Check size={14} className="text-indigo-500 flex-shrink-0" />
                      <span className="text-slate-500">{f}</span>
                    </li>
                  ))}
                </ul>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/register"
                    className="block text-center py-2.5 rounded-xl font-bold text-sm bg-indigo-500 text-white shadow-md shadow-indigo-200">
                    Upgrade to Pro
                  </Link>
                </motion.div>
              </div>
            </Reveal>
          </div>
          <Reveal className="text-center mt-5">
            <p className="text-xs text-slate-500">All plans include SSL, 99.9% uptime, and free templates. <a href="#" className="underline hover:text-slate-900">Questions? Talk to us.</a></p>
          </Reveal>
        </div>
      </section>

      {/* ══ CTA BANNER ══ */}
      <section className="py-20 px-6">
        <Reveal>
          <div className="max-w-4xl mx-auto rounded-3xl border border-slate-200 bg-slate-900 text-white p-14 text-center relative overflow-hidden">
            {/* subtle noise / texture feel via shadow ring */}
            <div className="absolute inset-0 pointer-events-none opacity-10"
              style={{ background: "radial-gradient(ellipse at 50% 0%,rgba(255,255,255,0.3) 0%,transparent 60%)" }} />
            <div className="relative">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/20 text-xs font-semibold text-white/70 mb-6">
                <Users size={11} /> 4,200+ teams already building
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                Start building better forms today.
              </h2>
              <p className="text-base text-white/60 mb-8 max-w-lg mx-auto">
                Free to start. No credit card required. Your first form live in under two minutes.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/register"
                    className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-slate-900 font-bold text-sm">
                    Get started free <ArrowRight size={15} />
                  </Link>
                </motion.div>
                <Link to="/login" className="text-sm font-medium text-white/60 hover:text-white transition-colors">
                  Already have an account? →
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="border-t border-slate-200 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
            <div className="col-span-2 md:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <FormCraftLogo size={32} />
                <span className="font-bold text-sm" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>FormCraft</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">Build better forms. Collect smarter data.</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-xs text-slate-500">All systems operational</span>
              </div>
            </div>
            {[
              { title: "Product", links: ["Form Builder", "AI Generation", "Analytics", "Changelog"] },
              { title: "Resources", links: ["Documentation", "Tutorials", "Status", "Community"] },
              { title: "Company", links: ["About", "Careers", "Privacy", "Terms", "Security"] },
            ].map(col => (
              <div key={col.title}>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">{col.title}</p>
                {col.links.map(l => (
                  <a key={l} href="#" className="block text-sm text-slate-500 hover:text-slate-900 transition-colors py-1">{l}</a>
                ))}
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-2">
            <p className="text-xs text-slate-500">© 2026 FormCraft</p>
            <p className="text-xs text-slate-500">Made for builders who care about data.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
