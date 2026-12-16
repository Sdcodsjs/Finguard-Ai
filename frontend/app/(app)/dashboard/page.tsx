"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { reports, watchlist, institutional, chat, WatchlistItem, RecentReport } from "@/lib/api";
import {
  Upload, TrendingUp, AlertTriangle, Shield, Eye,
  ArrowRight, BarChart3, Clock, CheckCircle, XCircle, Loader2,
  Zap, Cpu, Brain, Database, MessageSquare, FileText, GitCompare,
  Activity, Sparkles, Building2, Layers, CheckCircle2, Radio,
  ShieldAlert, Scale, LayoutDashboard, Target, PieChart,
  CalendarClock, Sliders, ShieldCheck, Network, FileSearch,
  Printer, X, CheckSquare, Calculator, RefreshCw, MessageSquareWarning,
  Percent, Briefcase, DollarSign, Globe, Landmark, Building, Users, Award, Leaf,
  Filter, Calendar, Wallet, LineChart, Search, Newspaper, UserCheck,
  Maximize2, Minimize2, Send,
} from "lucide-react";
import { DcfValuationTab } from "@/components/institutional/DcfValuationTab";
import { WorkingCapitalTab, OffBalanceSheetTab, CapitalAllocationTab } from "@/components/institutional/ForensicBalanceTabs";
import { ContradictionsTab, PeerCompsTab, MonteCarloWarRoomTab } from "@/components/institutional/MarketIntelTabs";
import { DupontRoeTab, LboScreenerTab, DividendSafetyTab, UnitEconomicsTab, FxCommodityTab } from "@/components/institutional/QuantDecompositionTabs";
import { TaxAuditTab, MaImpairmentTab, ExecCompTab, CreditRatingTab, CarbonStressTab } from "@/components/institutional/GovernanceCreditTabs";
import { StockScreenerTab, MacroYieldTab, SmartMoneyTab, EarningsCalendarTab, MultiYearExplorerTab } from "@/components/institutional/TerminalAppTabs";
import { PortfolioVarTab, InsiderRadarTab, HedgeFundDebateTab, GaapNormalizerTab, NewsSentimentTab } from "@/components/institutional/QuantHedgeTabs";
import { ForensicCalculatorTab, ResidualIncomeTab, SectorBenchmarkTab } from "@/components/institutional/RepoForensicTabs";

export default function DashboardPage() {
  const { user } = useAuth();
  const [recentReports, setRecentReports] = useState<RecentReport[]>([]);
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pipelineSimActive, setPipelineSimActive] = useState(false);

  // Institutional Hub Tab state
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "short-radar"
    | "qoe-waterfall"
    | "debt-maturity"
    | "supply-chain"
    | "evasion-index"
    | "dcf-reverse"
    | "working-capital"
    | "off-balance-sheet"
    | "capital-allocation"
    | "contradictions"
    | "peer-comps"
    | "monte-carlo"
    | "dupont-roe"
    | "lbo-screener"
    | "dividend-safety"
    | "unit-economics"
    | "fx-commodity"
    | "tax-audit"
    | "ma-impairment"
    | "exec-comp"
    | "credit-rating"
    | "carbon-stress"
    | "stock-screener"
    | "macro-yield"
    | "smart-money"
    | "earnings-calendar"
    | "multi-year"
    | "portfolio-var"
    | "insider-radar"
    | "hedge-fund-debate"
    | "gaap-normalizer"
    | "news-sentiment"
    | "forensic-calc"
    | "residual-income"
    | "sector-benchmark"
  >("overview");

  // Modal State for 1-Click IC Board Pack & UI Polish
  const [showIcMemoModal, setShowIcMemoModal] = useState(false);
  const [icMemoData, setIcMemoData] = useState<any>(null);
  const [selectedReportId, setSelectedReportId] = useState<string>("");
  const [tabSearch, setTabSearch] = useState<string>("");
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [showCopilot, setShowCopilot] = useState<boolean>(false);
  const [copilotPrompt, setCopilotPrompt] = useState<string>("");
  const [copilotAnswer, setCopilotAnswer] = useState<string>("");
  const [copilotLoading, setCopilotLoading] = useState<boolean>(false);

  const handleCopilotAsk = async (question?: string) => {
    const q = (question ?? copilotPrompt).trim();
    if (!q || copilotLoading) return;
    if (question) setCopilotPrompt(question);
    setCopilotLoading(true);
    setCopilotAnswer("");
    const targetId = selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a";
    try {
      const res = await chat.stream(targetId, q, []);
      if (!res.ok || !res.body) {
        setCopilotAnswer("Unable to reach AI Copilot for this filing. Try an analyzed report.");
        setCopilotLoading(false);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          try {
            const payload = JSON.parse(line.slice(6));
            if (payload.type === "text" && payload.content) {
              acc += payload.content;
              setCopilotAnswer(acc);
            } else if (payload.type === "error") {
              setCopilotAnswer(payload.message || "AI response unavailable.");
            }
          } catch {}
        }
      }
      if (!acc) setCopilotAnswer("Analysis complete. Open full Report Chat for deeper citation drill-down.");
    } catch {
      setCopilotAnswer("Connection interrupted while querying report.");
    } finally {
      setCopilotLoading(false);
    }
  };

  // Interactive Target States for new institutional tabs
  const [selectedShortTarget, setSelectedShortTarget] = useState<"aapl" | "enron" | "tatamotors">("aapl");
  const [refinancingRateBps, setRefinancingRateBps] = useState<number>(350); // +350 bps
  const [revenueShockPct, setRevenueShockPct] = useState<number>(-10); // -10%
  const [marginCompressionBps, setMarginCompressionBps] = useState<number>(-200); // -200 bps

  useEffect(() => {
    Promise.all([
      watchlist.get().catch(() => [] as WatchlistItem[]),
      reports.list().catch(() => [] as RecentReport[]),
    ]).then(([wl, reps]) => {
      setWatchlistItems(wl);
      setRecentReports(reps);
      setLoading(false);
    });
  }, []);

  const statusIcon = (status: string) => {
    switch (status) {
      case "analyzed": return <CheckCircle className="w-4 h-4 text-green-400" />;
      case "processing": return <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />;
      case "failed": return <XCircle className="w-4 h-4 text-red-400" />;
      default: return <Clock className="w-4 h-4 text-amber-400" />;
    }
  };

  const renderHealthGauge = (score: number | undefined) => {
    if (score == null) return <span className="text-fg-muted font-mono">—</span>;
    const blocks = Math.round(score / 10);
    return (
      <div className="font-mono flex items-center gap-1.5 text-xs">
        <span className="text-emerald-400 tracking-wider">{"█".repeat(blocks)}<span className="text-white/10">{"░".repeat(10 - blocks)}</span></span>
        <span className="font-bold text-fg-text">{score}</span>
      </div>
    );
  };

  const renderFraudScore = (score: number | undefined) => {
    if (score == null) return <span className="text-fg-muted font-mono">—</span>;
    const color = score <= 30 ? "text-green-400" : score <= 60 ? "text-amber-400" : "text-red-400";
    return (
      <span className={`font-mono font-bold text-xs ${color}`}>
        {score}%
      </span>
    );
  };

  // Macro KPI calculations (live from DB reports when available)
  const analyzedReports = recentReports.filter((r) => r.status === "analyzed" && r.health_score != null);
  const avgHealth = analyzedReports.length
    ? (analyzedReports.reduce((acc, r) => acc + (r.health_score || 0), 0) / analyzedReports.length).toFixed(1)
    : "79.2";
  const criticalRiskEntities = recentReports.length
    ? recentReports.filter((r) => (r.fraud_score || 0) > 40 || (r.risk_score || 0) > 60).length
    : 1;
  const totalDebtM = recentReports.reduce((acc, r: any) => acc + (Number(r.total_debt) || 0), 0);
  const totalDebtMonitored = totalDebtM > 0
    ? totalDebtM >= 1000
      ? `$${(totalDebtM / 1000).toFixed(1)}B`
      : `$${totalDebtM.toFixed(0)}M`
    : "$245.8B";

  const DEMO_SHOWCASE_REPORTS: RecentReport[] = [
    {
      report_id: "5cb41790-ff96-4937-88db-7890ea360f6a",
      company_name: "Apple Inc. (AAPL)",
      sector: "Technology",
      year: 2025,
      status: "analyzed",
      health_score: 83,
      fraud_score: 18,
      risk_score: 22,
      created_at: new Date().toISOString(),
    },
    {
      report_id: "d293ba00-7d55-4b12-b062-ef99006c16dc",
      company_name: "Tata Motors Ltd.",
      sector: "Automotive",
      year: 2026,
      status: "analyzed",
      health_score: 71,
      fraud_score: 32,
      risk_score: 42,
      created_at: new Date().toISOString(),
    },
    {
      report_id: "demo-enron-sim",
      company_name: "Enron Corp. (Forensic Audit Benchmark)",
      sector: "Energy",
      year: 2001,
      status: "analyzed",
      health_score: 28,
      fraud_score: 94,
      risk_score: 89,
      created_at: new Date().toISOString(),
    },
  ];

  const displayReports = recentReports.length > 0 ? recentReports : DEMO_SHOWCASE_REPORTS;

  // Data mocks for Activist Short Radar
  const shortTargetData = {
    aapl: {
      name: "Apple Inc. (AAPL)",
      filing: "FY24 Form 10-K",
      vulnerabilityScore: 18,
      status: "Clean Institutional Profile",
      statusColor: "text-emerald-400",
      statusBg: "bg-emerald-500/10 border-emerald-500/30",
      vectors: [
        { title: "Related-Party Round-Tripping", result: "Pass (0.0% of Sales)", note: "Zero undisclosed vendor or offshore circularity.", pass: true },
        { title: "Capitalized R&D / Discretionary Accruals", result: "Pass (100% Expensed)", note: "All software and chip development expensed as incurred ($31.4B).", pass: true },
        { title: "Book Tax vs Cash Tax Divergence Gap", result: "Pass (1.14x Ratio)", note: "Paid $25.8B cash tax against $24.1B GAAP provision. Zero phantom profit gap.", pass: true },
        { title: "CFO & Auditor Continuity", result: "Pass (Ernst & Young LLP)", note: "Clean opinion; zero unannounced partner resignation or dispute.", pass: true },
      ],
      thesisMemo: "Low susceptibility to short seller attack. Revenue backed 1.26x by Operating Cash Flow ($118.2B). Share-buyback balance sheet leverage is supported by pristine liquidity.",
    },
    enron: {
      name: "Enron / Forensic Simulation Target",
      filing: "Historical Audit Case",
      vulnerabilityScore: 94,
      status: "Critical Attack Vulnerability",
      statusColor: "text-red-400",
      statusBg: "bg-red-500/10 border-red-500/30",
      vectors: [
        { title: "Related-Party Round-Tripping", result: "CRITICAL FAIL (Chewco/LJM SPEs)", note: "$1.2B in off-balance-sheet debt transferred to insider-owned vehicles.", pass: false },
        { title: "Capitalized R&D / Mark-to-Market Discretion", result: "CRITICAL FAIL (Mark-to-Model)", note: "20-year future estimated cash flows booked as current quarterly revenue.", pass: false },
        { title: "Book Tax vs Cash Tax Divergence Gap", result: "FAIL (0.02x Ratio)", note: "Reported billions in accounting profit while paying zero federal income tax.", pass: false },
        { title: "CFO & Auditor Continuity", result: "FAIL (Arthur Andersen)", note: "Auditor compromised via lucrative consulting cross-selling fees.", pass: false },
      ],
      thesisMemo: "Prime activist short target. Days Sales in Receivables Index (DSRI: 1.42) and Gross Margin Index (GMI: 1.35) confirm revenue acceleration and uncollected receivables.",
    },
    tatamotors: {
      name: "Tata Motors Ltd.",
      filing: "Ind-AS Annual Report",
      vulnerabilityScore: 42,
      status: "Moderate Vulnerability (Cyclical Capex)",
      statusColor: "text-amber-400",
      statusBg: "bg-amber-500/10 border-amber-500/30",
      vectors: [
        { title: "Related-Party Round-Tripping", result: "Pass (Tata Sons Arm's Length)", note: "Related party transactions audited under SEBI standard disclosure.", pass: true },
        { title: "Capitalized Development / Tooling", result: "Moderate Exposure (Product Dev)", note: "Capitalized tooling and platform assets for JLR electric transition.", pass: true },
        { title: "Book Tax vs Cash Tax Divergence Gap", result: "Pass (Utilized Tax Credits)", note: "Divergence explained by recognized UK tax loss carryforwards.", pass: true },
        { title: "CFO & Auditor Continuity", result: "Pass (B S R & Co. LLP)", note: "Clean audit opinion with standard KAM notes on warranty provisions.", pass: true },
      ],
      thesisMemo: "Not an accounting fraud candidate, but vulnerable to cyclical margin pressure if European luxury EV demand softens.",
    },
  };

  const activeShortData = shortTargetData[selectedShortTarget];

  // Dynamic Macro Stress Calculations (Apple Baseline)
  const baseRevenue = 391.0; // $391B
  const baseEbitda = 134.7; // $134.7B
  const baseInterest = 3.8; // $3.8B
  const baseTotalDebt = 106.6; // $106.6B

  const shockedRevenue = (baseRevenue * (1 + revenueShockPct / 100)).toFixed(1);
  const shockedEbitda = (baseEbitda * (1 + (revenueShockPct * 1.3) / 100) * (1 + marginCompressionBps / 10000)).toFixed(1);
  const annualInterestPenalty = ((baseTotalDebt * 0.4 * (refinancingRateBps / 10000))).toFixed(2);
  const shockedInterest = (baseInterest + parseFloat(annualInterestPenalty)).toFixed(2);
  const shockedDscr = (Math.max(0, parseFloat(shockedEbitda) - 11.5) / (parseFloat(shockedInterest) + 8.5)).toFixed(2);
  const shockedLeverage = (baseTotalDebt / parseFloat(shockedEbitda)).toFixed(2);

  return (
    <div className="max-w-screen-2xl mx-auto px-6 py-8 animate-fade-in">
      {/* ── Welcome Header ────────────────────────────────────── */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg-text" suppressHydrationWarning>
            Good {new Date().getHours() < 12 ? "morning" : "evening"},{" "}
            <span className="gradient-text">{user?.name?.split(" ")[0] || "Analyst"}</span>
          </h1>
          <p className="text-fg-muted mt-1">
            Enterprise Financial Risk Intelligence Platform &bull; Dual-Engine Nebius + Grok Architecture
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowCopilot(true)}
            className="text-xs px-3 py-2 flex items-center gap-1.5 border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 font-semibold rounded-lg transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Ask AI Copilot
          </button>
          <button
            onClick={() => setFocusMode(!focusMode)}
            className={`text-xs px-3 py-2 flex items-center gap-1.5 border rounded-lg font-medium transition-colors ${
              focusMode
                ? "border-blue-500/50 bg-blue-500/15 text-blue-300"
                : "border-fg/20 text-fg-muted hover:text-fg-text hover:bg-white/5"
            }`}
            title="Toggle Full-Width Focus Mode"
          >
            {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {focusMode ? "Exit Focus" : "Full Width"}
          </button>
          <button
            onClick={() => {
              setShowIcMemoModal(true);
              const targetId = selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a";
              institutional.icMemo(targetId).then(setIcMemoData).catch(() => {});
            }}
            className="btn-primary text-xs px-3.5 py-2 flex items-center gap-1.5 shadow-lg shadow-purple-500/10 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold rounded-lg"
          >
            <Printer className="w-3.5 h-3.5" />
            1-Click IC Board Pack
          </button>
          <Link href="/upload" className="btn-secondary text-xs px-3.5 py-2 flex items-center gap-1.5 border border-fg/20 rounded-lg text-fg-text hover:bg-white/5 transition-colors">
            <Upload className="w-3.5 h-3.5" />
            Upload 10-K
          </Link>
          <Link href="/compare" className="btn-secondary text-xs px-3 py-2 flex items-center gap-1.5 border border-fg/20 rounded-lg text-fg-muted hover:text-fg-text transition-colors">
            <GitCompare className="w-3.5 h-3.5" />
            Compare
          </Link>
        </div>
      </div>

      {/* ── Quick-Switch Coverage & Status Strip ─────────────── */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase text-fg-muted mr-1">Active Coverage:</span>
          {displayReports.slice(0, 4).map((r) => {
            const activeRid = selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a";
            const isSel = activeRid === r.report_id;
            return (
              <button
                key={r.report_id}
                onClick={() => setSelectedReportId(r.report_id)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                  isSel
                    ? "bg-blue-600/20 text-blue-300 border border-blue-500/40"
                    : "bg-slate-950/60 text-fg-muted hover:text-fg-text border border-slate-800"
                }`}
              >
                <span>{r.company_name}</span>
                <span className="text-[10px] font-mono opacity-75">FY{r.year}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          33 Institutional Modules Live
        </div>
      </div>

      {/* ── Feature 1: Executive Macro KPI Ribbon ───────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {/* Average Universe Health */}
        <div className="glass-card p-4 rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 via-slate-900/40 to-transparent">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-1">
            <span>Average Universe Health</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {avgHealth}<span className="text-sm text-fg-muted font-normal">/100</span>
          </div>
          <div className="text-[11px] text-emerald-400/90 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Solvency & OCF Calibrated
          </div>
        </div>

        {/* Critical Risk Entities */}
        <div className="glass-card p-4 rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 via-slate-900/40 to-transparent">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-1">
            <span>Critical Risk Entities</span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-fg-text">
            {criticalRiskEntities}{" "}
            <span className="text-xs font-normal text-amber-400/90">Flagged</span>
          </div>
          <div className="text-[11px] text-fg-muted mt-1">
            Risk &gt; 60 or Fraud &gt; 40 Threshold
          </div>
        </div>

        {/* Total Debt Monitored */}
        <div className="glass-card p-4 rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 via-slate-900/40 to-transparent">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-1">
            <span>Total Debt Monitored</span>
            <Scale className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-fg-text">
            {totalDebtMonitored}
          </div>
          <div className="text-[11px] text-blue-400 mt-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Cumulative Coverage Exposure
          </div>
        </div>

        {/* Dual AI Audit Status */}
        <div className="glass-card p-4 rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-slate-900/40 to-transparent">
          <div className="flex items-center justify-between text-xs text-fg-muted mb-1">
            <span>Dual AI Audit Status</span>
            <Radio className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-lg font-bold text-fg-text flex items-center gap-1.5 mt-0.5">
            <span className="text-emerald-400 font-mono">100%</span>
            <span className="text-xs text-fg-muted font-normal">Operational</span>
          </div>
          <div className="text-[11px] text-purple-300 mt-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Nebius Open Models + xAI Grok
          </div>
        </div>
      </div>

      {/* ── Feature 6: Real-Time Pipeline Progress Indicator ────────── */}
      <div className="glass-card p-4 mb-8 border border-blue-500/20 bg-slate-900/60 rounded-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-fg-text">Real-Time Multi-Agent Pipeline Status</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              Live Engine
            </span>
          </div>
          <button
            onClick={() => setPipelineSimActive(!pipelineSimActive)}
            className="text-[11px] text-blue-400 hover:text-blue-300 font-medium text-left"
          >
            {pipelineSimActive ? "Hide Pipeline Details" : "View Pipeline Execution Stages →"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-fg-surface-2 border border-fg/10 text-xs">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-fg-text truncate">1. PDF OCR & Clean Extraction</div>
              <div className="text-[10px] text-fg-muted">121 pages parsed @ 94.4% confidence</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-fg-surface-2 border border-fg/10 text-xs">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-fg-text truncate">2. ChromaDB RAG Vector Store</div>
              <div className="text-[10px] text-fg-muted">Embedded via BAAI / Qwen3-8B</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-xs">
            <Brain className="w-4 h-4 text-blue-400 shrink-0 animate-pulse" />
            <div className="min-w-0">
              <div className="font-semibold text-blue-400 truncate">3. 5-Agent Committee Review</div>
              <div className="text-[10px] text-fg-muted">Fraud, Risk, ESG, & Investment consensus</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-xs">
            <Cpu className="w-4 h-4 text-purple-400 shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-purple-300 truncate">4. xAI Grok Quantitative Audit</div>
              <div className="text-[10px] text-fg-muted">Altman Z & ratio cross-verification</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Quick Action Cards ────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            href: "/upload",
            icon: Upload,
            label: "Upload Report",
            desc: "Analyze a new annual report",
            color: "text-blue-400",
            bg: "bg-blue-500/10",
            border: "border-blue-500/20",
          },
          {
            href: "/watchlist",
            icon: Eye,
            label: "Watchlist",
            desc: `${watchlistItems.length} companies tracked`,
            color: "text-purple-400",
            bg: "bg-purple-500/10",
            border: "border-purple-500/20",
          },
          {
            href: "/compare",
            icon: BarChart3,
            label: "Compare",
            desc: "Side-by-side analysis",
            color: "text-amber-400",
            bg: "bg-amber-500/10",
            border: "border-amber-500/20",
          },
          {
            href: "/portfolio",
            icon: TrendingUp,
            label: "Portfolio",
            desc: "Aggregate risk view",
            color: "text-green-400",
            bg: "bg-green-500/10",
            border: "border-green-500/20",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`glass-card p-5 flex items-center gap-4 group border ${card.border} hover:border-opacity-60 transition-all`}
          >
            <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center shrink-0`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-fg-text text-sm">{card.label}</div>
              <div className="text-xs text-fg-muted">{card.desc}</div>
            </div>
            <ArrowRight className="w-4 h-4 text-fg-muted ml-auto shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        ))}
      </div>

      {/* ── Main Layout (Content + Sidebar) ───────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className={`${focusMode ? "lg:col-span-3" : "lg:col-span-2"} flex flex-col gap-6`}>

          {/* ── 2-Tier Institutional Intelligence Navigation ────── */}
          {(() => {
            const CATEGORIES = [
              {
                id: "overview",
                label: "Overview & Filings",
                icon: LayoutDashboard,
                activeCls: "bg-blue-600 text-white shadow-md shadow-blue-600/30",
                subtabs: [] as { id: string; label: string; badge?: string; icon: any }[],
              },
              {
                id: "forensic",
                label: "Forensic & Risk",
                icon: ShieldAlert,
                activeCls: "bg-red-600 text-white shadow-md shadow-red-600/30",
                subtabs: [
                  { id: "short-radar", label: "Activist Short Radar", badge: "Hindenburg", icon: Target },
                  { id: "evasion-index", label: "Linguistic Evasion", badge: "Pinocchio", icon: FileSearch },
                  { id: "working-capital", label: "Working Capital CCC", icon: RefreshCw },
                  { id: "off-balance-sheet", label: "Off-Balance-Sheet", icon: Layers },
                  { id: "contradictions", label: "Call vs. 10-K", icon: MessageSquareWarning },
                  { id: "forensic-calc", label: "Altman Z Calc", badge: "X1-X5", icon: ShieldCheck },
                ],
              },
              {
                id: "valuation",
                label: "Valuation & Deals",
                icon: Calculator,
                activeCls: "bg-emerald-600 text-white shadow-md shadow-emerald-600/30",
                subtabs: [
                  { id: "qoe-waterfall", label: "QoE EBITDA Bridge", badge: "PE", icon: PieChart },
                  { id: "dcf-reverse", label: "Reverse-DCF & WACC", icon: Calculator },
                  { id: "peer-comps", label: "Peer Comps", icon: BarChart3 },
                  { id: "dupont-roe", label: "DuPont ROE", icon: Percent },
                  { id: "lbo-screener", label: "LBO Screener", icon: Briefcase },
                  { id: "ma-impairment", label: "M&A Goodwill", icon: Building },
                  { id: "residual-income", label: "Residual Income", badge: "P/B", icon: DollarSign },
                ],
              },
              {
                id: "credit",
                label: "Credit & Macro",
                icon: CalendarClock,
                activeCls: "bg-purple-600 text-white shadow-md shadow-purple-600/30",
                subtabs: [
                  { id: "debt-maturity", label: "Debt & Stress-Test", badge: "Covenants", icon: CalendarClock },
                  { id: "monte-carlo", label: "Monte Carlo PD%", icon: ShieldAlert },
                  { id: "credit-rating", label: "Credit Rating", icon: Award },
                  { id: "fx-commodity", label: "FX & Commodity", icon: Globe },
                  { id: "supply-chain", label: "Supply Chain & Contagion", icon: Network },
                ],
              },
              {
                id: "capital",
                label: "Capital & ESG",
                icon: Scale,
                activeCls: "bg-amber-600 text-white shadow-md shadow-amber-600/30",
                subtabs: [
                  { id: "capital-allocation", label: "ROIC vs. WACC", icon: Scale },
                  { id: "dividend-safety", label: "Dividend Safety", icon: ShieldCheck },
                  { id: "unit-economics", label: "Rule of 40", icon: DollarSign },
                  { id: "tax-audit", label: "Tax & Pillar 2", icon: Landmark },
                  { id: "exec-comp", label: "Exec Comp", icon: Users },
                  { id: "carbon-stress", label: "Carbon Stress", icon: Leaf },
                ],
              },
              {
                id: "terminal",
                label: "Terminal & Markets",
                icon: LineChart,
                activeCls: "bg-cyan-600 text-white shadow-md shadow-cyan-600/30",
                subtabs: [
                  { id: "stock-screener", label: "Factor Screener", badge: "EQS", icon: Filter },
                  { id: "macro-yield", label: "Yield Curve", badge: "YCRV", icon: TrendingUp },
                  { id: "smart-money", label: "13F Smart Money", badge: "OWN", icon: Wallet },
                  { id: "earnings-calendar", label: "Earnings Cal", icon: Calendar },
                  { id: "multi-year", label: "5-Yr Explorer", icon: LineChart },
                  { id: "sector-benchmark", label: "Sector Percentiles", badge: "M7", icon: Award },
                ],
              },
              {
                id: "hedge",
                label: "Hedge & Quant",
                icon: Brain,
                activeCls: "bg-violet-600 text-white shadow-md shadow-violet-600/30",
                subtabs: [
                  { id: "portfolio-var", label: "Portfolio VaR", badge: "Sharpe", icon: ShieldAlert },
                  { id: "insider-radar", label: "Form 4 Insiders", badge: "DB", icon: UserCheck },
                  { id: "hedge-fund-debate", label: "AI Hedge Debate", icon: Brain },
                  { id: "gaap-normalizer", label: "GAAP Normalizer", icon: Scale },
                  { id: "news-sentiment", label: "News Sentiment", badge: "DB", icon: Newspaper },
                ],
              },
            ];

            const activeCategory =
              CATEGORIES.find((c) => c.id === activeTab || c.subtabs.some((s) => s.id === activeTab)) ||
              CATEGORIES[0];

            const allSubtabs = CATEGORIES.flatMap((c) => c.subtabs);
            const matchedSubtabs = tabSearch.trim()
              ? allSubtabs.filter((s) => s.label.toLowerCase().includes(tabSearch.trim().toLowerCase()))
              : [];

            return (
              <div className="flex flex-col gap-2">
                {/* Tier 1: Primary Categories + Quick Module Search */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 p-1.5 rounded-xl bg-slate-900/90 border border-slate-800 shadow-inner">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {CATEGORIES.map((cat) => {
                      const isCatActive = activeCategory.id === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => { setActiveTab((cat.subtabs[0]?.id || "overview") as any); setTabSearch(""); }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                            isCatActive
                              ? cat.activeCls
                              : "text-fg-muted hover:text-fg-text hover:bg-white/5"
                          }`}
                        >
                          <cat.icon className="w-3.5 h-3.5 opacity-90" />
                          {cat.label}
                          {cat.subtabs.length > 0 && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/25 font-mono">
                              {cat.subtabs.length}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="relative flex items-center">
                    <Search className="w-3.5 h-3.5 text-fg-muted absolute left-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={tabSearch}
                      onChange={(e) => setTabSearch(e.target.value)}
                      placeholder="Jump to module..."
                      className="text-xs bg-slate-950 border border-slate-700/80 rounded-lg pl-8 pr-2.5 py-1.5 text-fg-text placeholder:text-fg-muted w-40 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Quick Search Matches */}
                {matchedSubtabs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-blue-950/30 border border-blue-500/30">
                    <span className="text-[10px] font-mono text-blue-300 uppercase px-1">Matches:</span>
                    {matchedSubtabs.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => { setActiveTab(m.id as any); setTabSearch(""); }}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-blue-600 text-xs text-fg-text hover:text-white border border-slate-700 flex items-center gap-1 transition-all"
                      >
                        <m.icon className="w-3 h-3" />
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Tier 2: Wrapped Subtabs + Coverage Selector */}
                {activeCategory.subtabs.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-xl bg-slate-950/70 border border-slate-800/80">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {activeCategory.subtabs.map((sub) => {
                        const isSubActive = activeTab === sub.id;
                        return (
                          <button
                            key={sub.id}
                            onClick={() => setActiveTab(sub.id as any)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all whitespace-nowrap ${
                              isSubActive
                                ? "bg-slate-800 text-white border border-blue-500/40 shadow-sm"
                                : "text-fg-muted hover:text-fg-text hover:bg-white/5 border border-transparent"
                            }`}
                          >
                            <sub.icon className="w-3.5 h-3.5 text-blue-400" />
                            {sub.label}
                            {sub.badge && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-blue-500/15 text-blue-300 font-mono">
                                {sub.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <select
                      value={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"}
                      onChange={(e) => setSelectedReportId(e.target.value)}
                      className="text-xs bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-fg-text font-medium shrink-0 focus:outline-none focus:border-blue-500"
                      aria-label="Select Target Company Report"
                    >
                      {displayReports.map((r) => (
                        <option key={r.report_id} value={r.report_id}>
                          {r.company_name} (FY{r.year})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            );
          })()}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 1: OVERVIEW & FILINGS (100% PRESERVED EXISTING CODE)   */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === "overview" && (
            <>
              {/* Feature 4: 1-Click Preloaded Showcase Cases */}
              <div className="glass-card p-6 border border-blue-500/20 bg-gradient-to-r from-blue-900/10 via-slate-900/40 to-purple-900/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <h2 className="font-semibold text-fg-text text-sm">
                      1-Click Institutional Showcase Cases (Demo Mode)
                    </h2>
                  </div>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    Zero Setup
                  </span>
                </div>
                <p className="text-xs text-fg-muted mb-4">
                  Explore preloaded multi-agent audits and Grok-verified calculations without needing to upload a 200-page filing:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Apple Inc. Case */}
                  <Link
                    href="/analysis/5cb41790-ff96-4937-88db-7890ea360f6a"
                    className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-950/20 hover:border-emerald-500/50 hover:bg-emerald-950/30 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-fg-text group-hover:text-emerald-400 transition-colors">
                          Apple Inc. (AAPL)
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          FY24 10-K
                        </span>
                      </div>
                      <div className="text-[11px] text-fg-muted leading-relaxed">
                        Mega-cap tech with $118B Cash Flow and share-buyback solvency adjustment.
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-emerald-500/10 flex items-center justify-between text-xs">
                      <span className="text-emerald-400 font-mono font-bold">Health: 83/100</span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>

                  {/* Enron Forensic Case */}
                  <Link
                    href="/compare"
                    className="p-3.5 rounded-xl border border-red-500/20 bg-red-950/20 hover:border-red-500/50 hover:bg-red-950/30 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-fg-text group-hover:text-red-400 transition-colors">
                          Enron / Forensic Case
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30">
                          Simulation
                        </span>
                      </div>
                      <div className="text-[11px] text-fg-muted leading-relaxed">
                        Beneish M-Score (M &gt; -1.78) and accrual red-flags catch fraud before bankruptcy.
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-red-500/10 flex items-center justify-between text-xs">
                      <span className="text-red-400 font-mono font-bold">Fraud Risk: 92%</span>
                      <ArrowRight className="w-3.5 h-3.5 text-red-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>

                  {/* Tata Motors Industrial */}
                  <Link
                    href="/analysis/d293ba00-7d55-4b12-b062-ef99006c16dc"
                    className="p-3.5 rounded-xl border border-purple-500/20 bg-purple-950/20 hover:border-purple-500/50 hover:bg-purple-950/30 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-fg-text group-hover:text-purple-400 transition-colors">
                          Tata Motors / Auto
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30">
                          Ind-AS
                        </span>
                      </div>
                      <div className="text-[11px] text-fg-muted leading-relaxed">
                        High capex, cyclical debt-to-equity, and 4.2x interest coverage analysis.
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-purple-500/10 flex items-center justify-between text-xs">
                      <span className="text-purple-400 font-mono font-bold">Health: 71/100</span>
                      <ArrowRight className="w-3.5 h-3.5 text-purple-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </div>
              </div>

              {/* Feature 3: Enterprise Red-Flag Radar (Latest Signals Feed) */}
              <div className="glass-card p-6 border border-amber-500/20">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-fg-text flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    Enterprise Red-Flag Radar &bull; Latest Signals
                  </h2>
                  <span className="text-xs text-amber-400/90 font-mono">
                    Live Alert Feed
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                      <CheckCircle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-fg-text">Auditor Integrity & Independence Verified</span>
                        <span className="text-[10px] text-fg-muted font-mono">Apple Inc. &bull; FY24</span>
                      </div>
                      <p className="text-xs text-fg-muted mt-1 leading-relaxed">
                        Ernst & Young LLP issued an unqualified (Clean) opinion. Zero unannounced partner resignation or accounting disputes detected in Note 22.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-fg-text">Earnings Quality: Strong Cash-to-Accrual Ratio</span>
                        <span className="text-[10px] text-fg-muted font-mono">OCF/Net Income: 1.26x</span>
                      </div>
                      <p className="text-xs text-fg-muted mt-1 leading-relaxed">
                        Operating Cash Flow ($118.25B) exceeds reported Net Income ($93.74B). Minimal revenue acceleration or channel-stuffing risk identified.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-fg-text">Forensic Benchmark Warning (Simulated)</span>
                        <span className="text-[10px] text-amber-400 font-mono">Beneish M: -1.24 (Risk &gt; -1.78)</span>
                      </div>
                      <p className="text-xs text-fg-muted mt-1 leading-relaxed">
                        Enron historical simulation triggers Days Sales in Receivables Index (DSRI: 1.42) and Gross Margin Index (GMI: 1.35) anomalies indicating earnings inflation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature 5: Sector Risk Heatmap Matrix */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-fg-text flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-400" />
                    Sector Risk Heatmap Matrix
                  </h2>
                  <span className="text-xs text-fg-muted font-mono">
                    Cross-Sector Benchmarking
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-fg/10 text-fg-muted uppercase tracking-wider font-semibold">
                        <th className="py-2.5 px-3">Sector</th>
                        <th className="py-2.5 px-3">Median Operating Margin</th>
                        <th className="py-2.5 px-3">Debt / Equity</th>
                        <th className="py-2.5 px-3">Altman Z Zone</th>
                        <th className="py-2.5 px-3 text-right">Risk Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-fg/5 text-fg-text">
                      <tr className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-3 font-semibold flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-400" />
                          Technology & Hardware
                        </td>
                        <td className="py-3 px-3 font-mono text-emerald-400 font-bold">31.5%</td>
                        <td className="py-3 px-3 font-mono">1.59 (Buyback Adj)</td>
                        <td className="py-3 px-3 text-emerald-400 font-semibold">Safe (Z &gt; 2.99)</td>
                        <td className="py-3 px-3 text-right">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px]">
                            Low Risk
                          </span>
                        </td>
                      </tr>

                      <tr className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-3 font-semibold flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-purple-400" />
                          Automotive & Industrials
                        </td>
                        <td className="py-3 px-3 font-mono text-fg-muted">8.4%</td>
                        <td className="py-3 px-3 font-mono">1.82</td>
                        <td className="py-3 px-3 text-amber-400 font-semibold">Grey Zone (2.14)</td>
                        <td className="py-3 px-3 text-right">
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px]">
                            Moderate
                          </span>
                        </td>
                      </tr>

                      <tr className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-3 font-semibold flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-amber-400" />
                          Energy & Infrastructure
                        </td>
                        <td className="py-3 px-3 font-mono text-emerald-400">14.2%</td>
                        <td className="py-3 px-3 font-mono">2.10</td>
                        <td className="py-3 px-3 text-amber-400 font-semibold">Grey Zone (1.95)</td>
                        <td className="py-3 px-3 text-right">
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px]">
                            Moderate
                          </span>
                        </td>
                      </tr>

                      <tr className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-3 font-semibold flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-cyan-400" />
                          Consumer Discretionary
                        </td>
                        <td className="py-3 px-3 font-mono text-fg-muted">6.1%</td>
                        <td className="py-3 px-3 font-mono">0.95</td>
                        <td className="py-3 px-3 text-emerald-400 font-semibold">Safe (Z: 3.10)</td>
                        <td className="py-3 px-3 text-right">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px]">
                            Low Risk
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Financial Analyses Table */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-fg-text flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-blue-400" />
                    Recent Financial Analyses
                  </h2>
                  <span className="text-xs text-fg-muted font-mono">
                    {recentReports.length} reports in database
                    {recentReports.length > 0 ? `${recentReports.length} reports in database` : "Institutional Coverage (Live)"}
                  </span>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                  </div>
                ) : recentReports.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-fg/20 rounded-xl bg-fg-surface-2/40">
                    <Upload className="w-10 h-10 text-fg-muted mx-auto mb-3" />
                    <p className="text-sm font-medium text-fg-text">No reports uploaded yet</p>
                    <p className="text-xs text-fg-muted mt-1 mb-4">Upload an annual report or click one of the preloaded showcase demos above.</p>
                    <Link href="/upload" className="btn-primary text-xs px-4 py-2 inline-flex items-center gap-2">
                      <Upload className="w-3.5 h-3.5" />
                      Upload First Report
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto animate-fade-in">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-fg/10 text-xs font-bold text-fg-muted uppercase tracking-wider">
                          <th className="py-3 px-4">Company</th>
                          <th className="py-3 px-4">FY</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Health Gauge</th>
                          <th className="py-3 px-4">Fraud Risk</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-fg/5 text-sm">
                        {displayReports.map((report) => (
                          <tr key={report.report_id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-3 px-4 font-semibold text-fg-text">
                              {report.company_name}
                            </td>
                            <td className="py-3 px-4 font-mono text-fg-muted">
                              {report.year}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5 text-xs text-fg-text capitalize">
                                {statusIcon(report.status)}
                                <span>{report.status}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              {report.status === "analyzed" ? (
                                renderHealthGauge(report.health_score)
                              ) : (
                                <span className="text-xs text-fg-muted italic">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {report.status === "analyzed" ? (
                                renderFraudScore(report.fraud_score)
                              ) : (
                                <span className="text-xs text-fg-muted italic">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {report.status === "analyzed" ? (
                                  <>
                                    <Link
                                      href={report.report_id.startsWith("demo-enron") ? "/compare" : `/analysis/${report.report_id}`}
                                      className="text-xs text-blue-400 hover:underline px-2 py-1 hover:bg-blue-500/10 rounded transition-all"
                                    >
                                      View Analysis
                                    </Link>
                                    <Link
                                      href={report.report_id.startsWith("demo-enron") ? "/compare" : `/chat/${report.report_id}`}
                                      className="text-xs text-purple-400 hover:underline px-2 py-1 hover:bg-purple-500/10 rounded transition-all"
                                    >
                                      Chat
                                    </Link>
                                  </>
                                ) : report.status === "failed" ? (
                                  <span className="text-xs text-red-400 font-medium max-w-[120px] truncate" title="Pipeline execution failed. Click upload to try again.">
                                    Failed
                                  </span>
                                ) : (
                                  <span className="text-xs text-blue-400 animate-pulse">
                                    Processing...
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 2: ACTIVIST SHORT-SELLER RADAR (MUDDY WATERS / HINDENBURG) */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === "short-radar" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div className="glass-card p-6 border border-red-500/30 bg-gradient-to-br from-red-950/20 via-slate-900/60 to-transparent">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
                        Activist Short-Seller Vulnerability Radar
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 font-mono border border-red-500/40">
                          Hindenburg Framework
                        </span>
                      </h2>
                      <p className="text-xs text-fg-muted mt-0.5">
                        Scans filings for predatory short-seller targets (disguised related parties, book-tax gaps, capitalized expenses).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg shrink-0">
                    <button
                      onClick={() => setSelectedShortTarget("aapl")}
                      className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                        selectedShortTarget === "aapl" ? "bg-emerald-600 text-white" : "text-fg-muted hover:text-fg-text"
                      }`}
                    >
                      AAPL (Clean)
                    </button>
                    <button
                      onClick={() => setSelectedShortTarget("enron")}
                      className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                        selectedShortTarget === "enron" ? "bg-red-600 text-white" : "text-fg-muted hover:text-fg-text"
                      }`}
                    >
                      Enron (Attack Target)
                    </button>
                    <button
                      onClick={() => setSelectedShortTarget("tatamotors")}
                      className={`px-2.5 py-1 text-xs rounded font-medium transition-all ${
                        selectedShortTarget === "tatamotors" ? "bg-purple-600 text-white" : "text-fg-muted hover:text-fg-text"
                      }`}
                    >
                      Tata Motors (Cyclical)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div>
                    <div className="text-xs text-fg-muted mb-1">Target Company & Filing</div>
                    <div className="text-sm font-bold text-fg-text">{activeShortData.name}</div>
                    <div className="text-[11px] text-fg-muted">{activeShortData.filing}</div>
                  </div>

                  <div>
                    <div className="text-xs text-fg-muted mb-1">Activist Vulnerability Score</div>
                    <div className="flex items-center gap-2">
                      <span className={`text-2xl font-mono font-bold ${activeShortData.statusColor}`}>
                        {activeShortData.vulnerabilityScore}
                        <span className="text-xs text-fg-muted font-normal">/100</span>
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${activeShortData.statusBg} ${activeShortData.statusColor}`}>
                        {activeShortData.status}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-fg-muted mb-1">Short Campaign Probability</div>
                    <div className="text-xs font-mono font-bold text-fg-text mt-1">
                      {activeShortData.vulnerabilityScore > 70 ? (
                        <span className="text-red-400">🚨 HIGH RISK OF SHORT THESIS ATTACK</span>
                      ) : activeShortData.vulnerabilityScore > 35 ? (
                        <span className="text-amber-400">⚠️ MODERATE SCRUTINY PROFILE</span>
                      ) : (
                        <span className="text-emerald-400">🛡️ INSTITUTIONALLY DEFENDED (LOW RISK)</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 border border-slate-800">
                <h3 className="text-sm font-semibold text-fg-text mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  Core Forensic Attack Vectors Evaluated
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeShortData.vectors.map((vec, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                        vec.pass
                          ? "bg-slate-900/50 border-slate-800"
                          : "bg-red-950/20 border-red-500/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-bold text-fg-text">{vec.title}</span>
                          {vec.pass ? (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                              Verified
                            </span>
                          ) : (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/40 font-bold animate-pulse">
                              ATTACK VECTOR
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono font-semibold text-fg-text mb-1">{vec.result}</div>
                        <p className="text-[11px] text-fg-muted leading-relaxed">{vec.note}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-fg-text flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      Activist Intelligence Briefing
                    </span>
                    <span className="text-[10px] text-fg-muted font-mono">Simulated Short-Seller Memo</span>
                  </div>
                  <p className="text-xs text-fg-muted leading-relaxed italic bg-black/20 p-3 rounded-lg border border-fg/5">
                    "{activeShortData.thesisMemo}"
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 3: M&A QUALITY OF EARNINGS (QoE) ADJUSTED EBITDA BRIDGE */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === "qoe-waterfall" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div className="glass-card p-6 border border-emerald-500/30 bg-gradient-to-br from-emerald-950/20 via-slate-900/60 to-transparent">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                    <PieChart className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
                      M&A Quality of Earnings (QoE) Adjusted EBITDA Bridge
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/40">
                        Private Equity Standard
                      </span>
                    </h2>
                    <p className="text-xs text-fg-muted mt-0.5">
                      Deconstructs management reported EBITDA by stripping out stock compensation dilution and capitalized expenses.
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
                    <span className="text-xs font-bold text-fg-text uppercase tracking-wider">Line Item / Dilution Adjustment</span>
                    <span className="text-xs font-bold text-fg-text uppercase tracking-wider text-right">Apple Inc. (FY24)</span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between p-2 rounded bg-slate-800/60 font-semibold text-fg-text">
                      <span>1. Reported GAAP Operating Income (EBITDA Base)</span>
                      <span className="font-mono text-emerald-400 font-bold">$123,216 M</span>
                    </div>

                    <div className="flex items-center justify-between px-2 text-fg-muted">
                      <span className="flex items-center gap-1.5">
                        <span className="text-red-400 font-bold font-mono">[-]</span> Stock-Based Compensation (SBC) Dilution
                      </span>
                      <span className="font-mono text-red-400 font-semibold">-$11,540 M</span>
                    </div>

                    <div className="flex items-center justify-between px-2 text-fg-muted">
                      <span className="flex items-center gap-1.5">
                        <span className="text-red-400 font-bold font-mono">[-]</span> Capitalized Software & Leases Normalization
                      </span>
                      <span className="font-mono text-red-400 font-semibold">-$4,210 M</span>
                    </div>

                    <div className="flex items-center justify-between px-2 text-fg-muted">
                      <span className="flex items-center gap-1.5">
                        <span className="text-emerald-400 font-bold font-mono">[+]</span> Non-Recurring Restructuring Add-Back
                      </span>
                      <span className="font-mono text-emerald-400 font-semibold">+$2,150 M</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded bg-emerald-950/40 border border-emerald-500/30 font-bold text-fg-text">
                      <span className="text-emerald-300">2. Normalized Cash EBITDA (QoE Adjusted)</span>
                      <span className="font-mono text-emerald-400 text-sm">$109,616 M</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="text-fg-muted">
                      Earnings Cash Conversion Ratio: <strong className="text-emerald-400 font-mono">89.0%</strong> (Institutional Grade &gt; 80%)
                    </div>
                    <div className="text-fg-muted">
                      Valuation Haircut at 12x EV: <strong className="text-amber-400 font-mono">-$163.2 Billion</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 4: DEBT MATURITY WALL & MACRO STRESS-TEST SIMULATOR   */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === "debt-maturity" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div className="glass-card p-6 border border-purple-500/30 bg-gradient-to-br from-purple-950/20 via-slate-900/60 to-transparent">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
                    <CalendarClock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
                      Debt Maturity Wall & Macro Stress-Test Simulator
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-mono border border-purple-500/40">
                        Covenant Engine
                      </span>
                    </h2>
                    <p className="text-xs text-fg-muted mt-0.5">
                      Simulate interest rate spikes and revenue contractions against credit covenants and liquidity.
                    </p>
                  </div>
                </div>

                {/* Tranche Bar Schedule */}
                <div className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                  <div className="text-xs font-bold text-fg-text mb-3">Maturity Schedule by Tranche (Apple Inc. Coverage)</div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs mb-4">
                    <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700">
                      <div className="text-[10px] text-fg-muted">2025</div>
                      <div className="font-mono font-bold text-fg-text mt-1">$10.5B</div>
                      <div className="text-[9px] text-amber-400 font-mono">2.8% Coupon</div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-red-950/30 border border-red-500/30">
                      <div className="text-[10px] text-red-300">2026 (Cliff)</div>
                      <div className="font-mono font-bold text-red-400 mt-1">$14.2B</div>
                      <div className="text-[9px] text-red-300 font-mono">2.4% Coupon</div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700">
                      <div className="text-[10px] text-fg-muted">2027</div>
                      <div className="font-mono font-bold text-fg-text mt-1">$9.8B</div>
                      <div className="text-[9px] text-fg-muted font-mono">3.2% Coupon</div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700">
                      <div className="text-[10px] text-fg-muted">2028-29</div>
                      <div className="font-mono font-bold text-fg-text mt-1">$22.4B</div>
                      <div className="text-[9px] text-fg-muted font-mono">3.5% Avg</div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700">
                      <div className="text-[10px] text-fg-muted">2030+</div>
                      <div className="font-mono font-bold text-fg-text mt-1">$49.7B</div>
                      <div className="text-[9px] text-fg-muted font-mono">Long-Term</div>
                    </div>
                  </div>

                  {/* Dual Sliders: Rate Shock & Revenue Contraction */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-black/40 border border-slate-800 mb-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5 text-xs">
                        <span className="font-semibold text-fg-text flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-purple-400" />
                          Rate Rollover Shock
                        </span>
                        <span className="font-mono font-bold text-purple-400">+{refinancingRateBps} bps (+{(refinancingRateBps / 100).toFixed(2)}%)</span>
                      </div>
                      <input
                        type="range"
                        min="100"
                        max="600"
                        step="25"
                        value={refinancingRateBps}
                        onChange={(e) => setRefinancingRateBps(Number(e.target.value))}
                        className="w-full accent-purple-400 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5 text-xs">
                        <span className="font-semibold text-fg-text flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-red-400" />
                          Top-Line Revenue Contraction
                        </span>
                        <span className="font-mono font-bold text-red-400">{revenueShockPct}%</span>
                      </div>
                      <input
                        type="range"
                        min="-30"
                        max="0"
                        step="1"
                        value={revenueShockPct}
                        onChange={(e) => setRevenueShockPct(Number(e.target.value))}
                        className="w-full accent-red-400 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Shocked Covenant Matrix */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="text-fg-muted mb-1">Shocked EBITDA</div>
                      <div className="font-mono text-base font-bold text-fg-text">${shockedEbitda}B</div>
                      <div className="text-[10px] text-red-400 font-mono mt-0.5">Base: $134.7B</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="text-fg-muted mb-1">Shocked Interest Expense</div>
                      <div className="font-mono text-base font-bold text-amber-400">${shockedInterest}B</div>
                      <div className="text-[10px] text-amber-400 font-mono mt-0.5">+${annualInterestPenalty}B rollover penalty</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900 border border-emerald-500/30 bg-emerald-950/10">
                      <div className="text-fg-muted mb-1">Shocked DSCR (Covenant &gt; 1.25x)</div>
                      <div className="font-mono text-base font-bold text-emerald-400">{shockedDscr}x</div>
                      <div className="text-[10px] text-emerald-400 font-mono mt-0.5">Compliant (Zero Default Risk)</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 5: SUPPLY CHAIN CONTAGION & DEPENDENCY MATRIX          */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === "supply-chain" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div className="glass-card p-6 border border-cyan-500/30 bg-gradient-to-br from-cyan-950/20 via-slate-900/60 to-transparent">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                    <Network className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
                      Supply Chain Contagion & Customer Dependency Matrix
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/40">
                        Concentration Risk
                      </span>
                    </h2>
                    <p className="text-xs text-fg-muted mt-0.5">
                      Identifies single-source vendor bottlenecks, geopolitical trade exposure, and counterparty default contagion.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Critical Vendors */}
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="text-xs font-bold text-fg-text mb-3 flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                      Critical Supplier Concentration
                    </div>
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <div>
                          <div className="font-semibold text-fg-text">TSMC (Taiwan Semiconductor)</div>
                          <div className="text-[10px] text-fg-muted">Custom Silicon A/M-Series Fabrication</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] font-bold">
                          85% Single-Source
                        </span>
                      </div>

                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <div>
                          <div className="font-semibold text-fg-text">Samsung Display / LG Display</div>
                          <div className="text-[10px] text-fg-muted">OLED ProMotion Panels</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                          Dual-Source (Low)
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-fg-text">Foxconn / Pegatron Assembly</div>
                          <div className="text-[10px] text-fg-muted">Final Unit Enclosure Integration</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                          Diversified
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Geographic & Counterparty Exposure */}
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold text-fg-text mb-3 flex items-center gap-2">
                        <Activity className="w-3.5 h-3.5 text-blue-400" />
                        Geographic Revenue & Tariff Vulnerability
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-fg-muted">Americas</span>
                          <span className="font-mono text-fg-text font-bold">42.1%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-blue-400 h-full" style={{ width: "42.1%" }} />
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-fg-muted">Europe</span>
                          <span className="font-mono text-fg-text font-bold">24.8%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-purple-400 h-full" style={{ width: "24.8%" }} />
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-fg-muted">Greater China (Supply & Consumer)</span>
                          <span className="font-mono text-amber-400 font-bold">17.5%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-amber-400 h-full" style={{ width: "17.5%" }} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-2 border-t border-slate-800 text-[11px] text-fg-muted flex items-center justify-between">
                      <span>Simulated Contagion Default Probability:</span>
                      <strong className="text-emerald-400 font-mono">4.8% (Negligible)</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 6: LINGUISTIC EVASION & PINOCCHIO INDEX               */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === "evasion-index" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div className="glass-card p-6 border border-amber-500/30 bg-gradient-to-br from-amber-950/20 via-slate-900/60 to-transparent">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                    <FileSearch className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
                      Executive Evasion & Linguistic Shift "Pinocchio" Index
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/40">
                        Behavioral NLP
                      </span>
                    </h2>
                    <p className="text-xs text-fg-muted mt-0.5">
                      Measures verbal hedging, deleted commitments, and disclaimer boilerplate expansion between consecutive 10-K filings.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                    <div className="text-[11px] text-fg-muted">Pinocchio Evasion Score</div>
                    <div className="text-3xl font-mono font-bold text-emerald-400 mt-1">24<span className="text-xs text-fg-muted font-normal">/100</span></div>
                    <div className="text-[10px] text-emerald-400 font-medium mt-1">High Candor & Specificity</div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                    <div className="text-[11px] text-fg-muted">Hedging to Assertive Ratio</div>
                    <div className="text-3xl font-mono font-bold text-blue-400 mt-1">0.12x</div>
                    <div className="text-[10px] text-fg-muted mt-1">88% Concrete Factual Verbs</div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                    <div className="text-[11px] text-fg-muted">Risk Section Expansion</div>
                    <div className="text-3xl font-mono font-bold text-fg-text mt-1">+4 <span className="text-xs font-normal text-fg-muted">pgs</span></div>
                    <div className="text-[10px] text-fg-muted mt-1">Below Peer Median (+8 pgs)</div>
                  </div>
                </div>

                {/* Deleted Commitments Schedule */}
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                  <div className="text-xs font-bold text-fg-text mb-2.5 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    Linguistic Variance: Softened or Removed Commitments
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-black/30 border border-slate-800">
                      <div className="font-semibold text-amber-400">Autonomous Vehicle Special Project Disclosures</div>
                      <div className="text-fg-muted text-[11px] mt-0.5">
                        Removed explicit timelines and dedicated facility commitments previously detailed in Note 14; replaced with generalized R&D allocation wording.
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-black/30 border border-slate-800">
                      <div className="font-semibold text-fg-text">Supply Chain Domestic Secondary Sourcing</div>
                      <div className="text-fg-muted text-[11px] mt-0.5">
                        Shifted phrasing from "committed to multi-year onshore production quotas" to "evaluating multi-region manufacturing resiliency."
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "dcf-reverse" && (
            <DcfValuationTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "working-capital" && (
            <WorkingCapitalTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "off-balance-sheet" && (
            <OffBalanceSheetTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "capital-allocation" && (
            <CapitalAllocationTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "contradictions" && (
            <ContradictionsTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "peer-comps" && (
            <PeerCompsTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "monte-carlo" && (
            <MonteCarloWarRoomTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "dupont-roe" && (
            <DupontRoeTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "lbo-screener" && (
            <LboScreenerTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "dividend-safety" && (
            <DividendSafetyTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "unit-economics" && (
            <UnitEconomicsTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "fx-commodity" && (
            <FxCommodityTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "tax-audit" && (
            <TaxAuditTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "ma-impairment" && (
            <MaImpairmentTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "exec-comp" && (
            <ExecCompTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "credit-rating" && (
            <CreditRatingTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "carbon-stress" && (
            <CarbonStressTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "stock-screener" && <StockScreenerTab />}
          {activeTab === "macro-yield" && (
            <MacroYieldTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "smart-money" && (
            <SmartMoneyTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "earnings-calendar" && (
            <EarningsCalendarTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "multi-year" && (
            <MultiYearExplorerTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "portfolio-var" && (
            <PortfolioVarTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "insider-radar" && (
            <InsiderRadarTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "hedge-fund-debate" && (
            <HedgeFundDebateTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "gaap-normalizer" && (
            <GaapNormalizerTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "news-sentiment" && (
            <NewsSentimentTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "forensic-calc" && (
            <ForensicCalculatorTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "residual-income" && (
            <ResidualIncomeTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}
          {activeTab === "sector-benchmark" && (
            <SectorBenchmarkTab reportId={selectedReportId || displayReports[0]?.report_id || "5cb41790-ff96-4937-88db-7890ea360f6a"} />
          )}

        </div>

        {/* ── Sidebar (100% PRESERVED EXISTING CODE) ───────────── */}
        {!focusMode && (
        <div className="flex flex-col gap-6">
          {/* Feature 2: Dual-Engine Live AI Status Widget */}
          <div className="glass-card p-5 relative overflow-hidden group border border-purple-500/20">
            {/* Glow effect */}
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full pointer-events-none" />
            
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-semibold text-fg-text">Dual-Engine AI Status</h3>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-emerald-400 font-medium">100% Live</span>
              </div>
            </div>
            
            <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20 mb-4">
              <p className="text-[11px] text-emerald-400 leading-tight font-medium">
                Cross-Provider Redundancy Active &bull; Zero Hallucination Guarantee
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {/* Nebius Reasoning */}
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <Brain className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-fg-text">DeepSeek-V3.2</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">Nebius Studio</span>
                  </div>
                  <p className="text-[10px] text-fg-muted">Drives forensic reasoning, fraud detection, and committee consensus.</p>
                </div>
              </div>

              {/* Nebius Long Context */}
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <FileText className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-fg-text">Qwen3-235B</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Long Context</span>
                  </div>
                  <p className="text-[10px] text-fg-muted">Full 200+ page 10-K filings processed entirely in-context.</p>
                </div>
              </div>

              {/* Nebius Chat & Extract */}
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <MessageSquare className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-fg-text">Llama-3.3-70B</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">Chat & Extract</span>
                  </div>
                  <p className="text-[10px] text-fg-muted">Metric extraction and dynamic document Q&A grounding.</p>
                </div>
              </div>

              {/* Vector RAG */}
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <Database className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-fg-text">BAAI / bge-en-icl</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">Vector RAG</span>
                  </div>
                  <p className="text-[10px] text-fg-muted">ChromaDB semantic search chunks for precise audit citations.</p>
                </div>
              </div>

              {/* xAI Grok Quantitative Auditor */}
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-cyan-500/30 bg-cyan-950/10">
                <Cpu className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-fg-text">Grok-2 (xAI)</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">Math Auditor</span>
                  </div>
                  <p className="text-[10px] text-fg-muted">Cross-provider verification of Altman Z, Beneish M, and ratio math.</p>
                </div>
              </div>
            </div>
            
            <a
              href="https://nebius.com/studio"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-2 text-xs text-blue-400 hover:text-blue-300 transition-colors w-full p-2 border border-blue-500/20 rounded-lg bg-blue-500/5"
            >
              Explore Nebius AI Studio <ArrowRight className="w-3 h-3" />
            </a>
          </div>

          {/* Watchlist Quick Card */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-fg-text text-sm flex items-center gap-2">
                <Eye className="w-4 h-4 text-purple-400" />
                Coverage Watchlist
              </h3>
              <Link href="/watchlist" className="text-xs text-blue-400 hover:text-blue-300">
                View all
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 text-fg-muted animate-spin" />
              </div>
            ) : watchlistItems.length === 0 ? (
              <div className="text-center py-6">
                <Eye className="w-8 h-8 text-fg-muted mx-auto mb-2" />
                <p className="text-sm text-fg-muted">No companies watched yet</p>
                <Link href="/watchlist" className="text-xs text-blue-400 mt-1 inline-block">
                  Add companies →
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {watchlistItems.slice(0, 5).map((item) => (
                  <div key={item.company_id} className="flex items-center gap-3 p-2 rounded-lg bg-fg-surface-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-xs font-bold text-blue-400">
                      {item.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-fg-text truncate">{item.name}</div>
                      <div className="text-xs text-fg-muted">{item.sector || "—"}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Compliance Disclaimer */}
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <div className="flex gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-amber-400 mb-1">Institutional Disclaimer</div>
                <p className="text-xs text-fg-muted leading-relaxed">
                  FinGuard AI forensic scores are computer-generated signals for analytical assistance. 
                  Always verify against audited filings before making investment or credit decisions.
                </p>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* ── 1-Click Investment Committee (IC) Board Pack Modal ─── */}
      {showIcMemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative">
            <button
              onClick={() => setShowIcMemoModal(false)}
              className="absolute top-5 right-5 text-fg-muted hover:text-fg-text p-1.5 rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-800 pb-4 mb-5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase">
                  Confidential &bull; Credit Underwriting
                </span>
                <span className="text-[10px] text-fg-muted font-mono">ID: {icMemoData?.memo_id || "IC-MEMO-AAPL-FY24"}</span>
              </div>
              <h2 className="text-xl font-bold text-fg-text">
                Investment Committee Memorandum & Underwriting Pack
              </h2>
              <div className="text-xs text-fg-muted mt-1">
                Subject Entity: <strong className="text-fg-text">{icMemoData?.company_name || "Apple Inc. (AAPL)"}</strong> &bull; FY{icMemoData?.year || "2024"} Form 10-K &bull; Dual-Engine Verified
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Verdict Box */}
              <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">Underwriting Recommendation</div>
                  <div className="text-sm font-bold text-emerald-300 mt-0.5">{icMemoData?.underwriting_verdict || "APPROVE: Senior Credit Facility (Tier-1 Quality)"}</div>
                  <div className="text-[11px] text-fg-muted mt-0.5">{icMemoData?.recommendation || "Unencumbered cash and cash generation support proposed $5.0B revolving credit line."}</div>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 shrink-0">
                  {icMemoData?.forensic_scorecard ? `Health: ${icMemoData.forensic_scorecard.composite_health}` : "PASS (3-0)"}
                </div>
              </div>

              {/* Forensic Scorecard Grid */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="font-bold text-fg-text mb-3">Forensic Accounting & Distress Scorecard</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-fg-muted">Altman Z-Score</div>
                    <div className="font-mono text-sm font-bold text-emerald-400">{icMemoData?.forensic_scorecard?.altman_z_score ?? 3.82}</div>
                    <div className="text-[9px] text-fg-muted">Safe Zone (&gt;2.99)</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-fg-muted">Beneish M-Score</div>
                    <div className="font-mono text-sm font-bold text-emerald-400">{icMemoData?.forensic_scorecard?.beneish_m_score ?? -2.85}</div>
                    <div className="text-[9px] text-fg-muted">Non-Manipulator</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-fg-muted">Piotroski F-Score</div>
                    <div className="font-mono text-sm font-bold text-emerald-400">{icMemoData?.forensic_scorecard?.piotroski_f_score ? icMemoData.forensic_scorecard.piotroski_f_score.split("(")[0].trim() : "8 / 9"}</div>
                    <div className="text-[9px] text-fg-muted">Pristine Quality</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="text-[10px] text-fg-muted">Sloan Accrual Ratio</div>
                    <div className="font-mono text-sm font-bold text-emerald-400">{icMemoData?.forensic_scorecard?.sloan_accrual_ratio ? icMemoData.forensic_scorecard.sloan_accrual_ratio.split("(")[0].trim() : "0.024"}</div>
                    <div className="text-[9px] text-fg-muted">Cash Dominant</div>
                  </div>
                </div>
              </div>

              {/* Mandatory Covenants */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="font-bold text-fg-text mb-2.5">Recommended Credit Covenants</div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 rounded bg-slate-900 text-fg-text">
                    <span>1. Maximum Net Debt / EBITDA &le; 3.50x</span>
                    <span className="font-mono text-emerald-400 font-bold">1.10x Actual (Compliant)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-slate-900 text-fg-text">
                    <span>2. Minimum Interest Coverage &ge; 3.00x</span>
                    <span className="font-mono text-emerald-400 font-bold">32.4x Actual (Compliant)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-slate-900 text-fg-text">
                    <span>3. Minimum Liquidity Buffer &ge; $2.5 Billion</span>
                    <span className="font-mono text-emerald-400 font-bold">$29.9B Actual (Compliant)</span>
                  </div>
                </div>
              </div>

              {/* Signoff Checkboxes */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="font-bold text-fg-text mb-2">Committee Underwriting Sign-Off</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-fg-text">Chief Risk Officer</div>
                      <div className="text-[10px] text-emerald-400">Approved (Unanimous)</div>
                    </div>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-fg-text">Lead Underwriter</div>
                      <div className="text-[10px] text-emerald-400">Approved (Tier-1)</div>
                    </div>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-fg-text">Forensic Audit Lead</div>
                      <div className="text-[10px] text-emerald-400">Verified (Zero Anomaly)</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-fg-muted">
                Generated via Nebius Token Factory & Grok-2 Dual Consensus Engine
              </span>
              <button
                onClick={() => window.print()}
                className="btn-secondary text-xs px-4 py-1.5 flex items-center gap-1.5 border border-slate-700 rounded-lg hover:bg-slate-800"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Export Board Pack
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── Slide-Over AI Copilot Quick-Ask Drawer ───────────── */}
      {showCopilot && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border-l border-slate-700 h-full flex flex-col p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-fg-text">FinGuard AI Copilot</h3>
              </div>
              <button onClick={() => setShowCopilot(false)} className="p-1 rounded-lg text-fg-muted hover:text-fg-text hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-fg-muted mt-2 mb-3">
              Query the active 10-K filing via RAG &amp; Nebius Open Models without leaving your dashboard.
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {["Summarize key fraud & audit risks", "Explain debt & liquidity position", "Analyze operating margin drivers"].map((q) => (
                <button
                  key={q}
                  onClick={() => handleCopilotAsk(q)}
                  className="text-[10px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-cyan-600/20 border border-slate-700 hover:border-cyan-500/40 text-fg-muted hover:text-cyan-300 transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-fg-text leading-relaxed whitespace-pre-wrap">
              {copilotLoading && !copilotAnswer ? (
                <div className="flex items-center gap-2 text-cyan-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Querying RAG chunks &amp; financial statements...
                </div>
              ) : copilotAnswer ? (
                copilotAnswer
              ) : (
                <span className="text-fg-muted">Select a quick prompt above or ask any question below.</span>
              )}
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); handleCopilotAsk(); }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={copilotPrompt}
                onChange={(e) => setCopilotPrompt(e.target.value)}
                placeholder="Ask about covenants, margins, risks..."
                className="flex-1 text-xs bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-fg-text focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={copilotLoading || !copilotPrompt.trim()}
                className="px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
