"use client";
import { useState } from "react";
import { institutional } from "@/lib/api";
import { downloadCsv } from "@/lib/exportCsv";
import { useInstitutionalData } from "./useInstitutionalData";
import { AlertTriangle, Calendar, Download, Filter, LineChart, Loader2, TrendingUp, Wallet } from "lucide-react";

function StatusView({ loading, error }: { loading: boolean; error: string | null }) {
  if (error) {
    return (
      <div className="glass-card p-6 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }
  if (loading) {
    return <div className="glass-card p-10 flex justify-center"><Loader2 className="w-6 h-6 text-blue-400 animate-spin" /></div>;
  }
  return null;
}

export function StockScreenerTab() {
  const [preset, setPreset] = useState<"all" | "quality" | "forensic" | "value">("all");
  const { data, loading, error } = useInstitutionalData(() => institutional.screener(preset), [preset]);

  return (
    <div className="glass-card p-6 border border-blue-500/30 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400"><Filter className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">AI Factor Stock Screener (Bloomberg EQS Style)</h2>
            <p className="text-xs text-fg-muted">Filter analyzed coverage and benchmarks by Quality, Forensic Risk, or Deep Value.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800 text-xs">
            {[
              { id: "all", label: "All" },
              { id: "quality", label: "Quality" },
              { id: "forensic", label: "Forensic Alerts" },
              { id: "value", label: "Value (<18x)" },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPreset(p.id as any)}
                className={`px-2.5 py-1 rounded font-medium ${preset === p.id ? "bg-blue-600 text-white" : "text-fg-muted hover:text-fg-text"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          {data?.items && (
            <button
              onClick={() => downloadCsv(`factor-screener-${preset}.csv`, data.items)}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-blue-400 text-fg-muted hover:text-fg-text flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          )}
        </div>
      </div>

      {loading || error || !data ? (
        <StatusView loading={loading} error={error} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-fg-muted uppercase">
                <th className="py-2 px-3">Entity</th>
                <th className="py-2 px-3">Sector</th>
                <th className="py-2 px-3">Health</th>
                <th className="py-2 px-3">Fraud Risk</th>
                <th className="py-2 px-3">Op Margin</th>
                <th className="py-2 px-3">EV/EBITDA</th>
                <th className="py-2 px-3 text-right">Factor Tag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {data.items.map((row: any) => (
                <tr key={row.company} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-3 font-sans font-semibold text-fg-text">{row.company}</td>
                  <td className="py-2.5 px-3 font-sans text-fg-muted">{row.sector}</td>
                  <td className="py-2.5 px-3 text-emerald-400 font-bold">{row.health_score}</td>
                  <td className={`py-2.5 px-3 font-bold ${row.fraud_score >= 40 ? "text-red-400" : "text-emerald-400"}`}>{row.fraud_score}%</td>
                  <td className="py-2.5 px-3 text-fg-text">{row.op_margin_pct}%</td>
                  <td className="py-2.5 px-3 text-fg-muted">{row.ev_ebitda}x</td>
                  <td className="py-2.5 px-3 text-right font-sans">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${row.fraud_score >= 40 ? "bg-red-500/20 text-red-400" : "bg-emerald-500/15 text-emerald-400"}`}>
                      {row.factor_tag}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function MacroYieldTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.macroYield(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-cyan-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400"><TrendingUp className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">Macro Yield Curve &amp; Credit Regime Radar (YCRV)</h2>
          <p className="text-xs text-fg-muted">{data.regime} &bull; 10Y-2Y Spread: <strong className="text-cyan-300 font-mono">+{data.spread_10y_2y_bps} bps</strong></p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Fed Funds Rate</div>
          <div className="text-xl font-mono font-bold text-fg-text mt-1">{data.fed_funds_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">CPI YoY Inflation</div>
          <div className="text-xl font-mono font-bold text-amber-400 mt-1">{data.cpi_yoy_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">HY Credit OAS Spread</div>
          <div className="text-xl font-mono font-bold text-purple-400 mt-1">{data.hy_credit_oas_bps} bps</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">+100 bps Refi Impact</div>
          <div className="text-xl font-mono font-bold text-cyan-400 mt-1">${data.refinancing_100bps_cost_b}B</div>
        </div>
      </div>
      {/* Inline SVG Treasury Yield Curve */}
      {(() => {
        const pts = data.curve || [];
        const minY = Math.min(...pts.map((p: any) => p.yield_pct)) - 0.15;
        const maxY = Math.max(...pts.map((p: any) => p.yield_pct)) + 0.15;
        const coords = pts.map((p: any, idx: number) => {
          const x = 30 + (idx * 340) / Math.max(1, pts.length - 1);
          const y = 78 - ((p.yield_pct - minY) / Math.max(0.1, maxY - minY)) * 60;
          return { ...p, x, y };
        });
        const polyline = coords.map((c: any) => `${c.x},${c.y}`).join(" ");
        return (
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 mb-3">
            <svg viewBox="0 0 400 95" className="w-full h-24 overflow-visible">
              <polyline fill="none" stroke="#22d3ee" strokeWidth="2.5" points={polyline} />
              {coords.map((c: any) => (
                <g key={c.tenor}>
                  <circle cx={c.x} cy={c.y} r="4" fill="#06b6d4" stroke="#0f172a" strokeWidth="1.5" />
                  <text x={c.x} y={c.y - 8} textAnchor="middle" fill="#67e8f9" fontSize="9" fontFamily="monospace">{c.yield_pct}%</text>
                  <text x={c.x} y="92" textAnchor="middle" fill="#94a3b8" fontSize="9">{c.tenor}</text>
                </g>
              ))}
            </svg>
          </div>
        );
      })()}

      <div className="grid grid-cols-5 gap-2 text-center text-xs">
        {data.curve.map((pt: any) => (
          <div key={pt.tenor} className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] text-fg-muted">{pt.tenor} UST</div>
            <div className="font-mono font-bold text-cyan-300 mt-1">{pt.yield_pct}%</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SmartMoneyTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.smartMoney(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-purple-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400"><Wallet className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">13F Institutional Ownership &amp; Smart Money Flow</h2>
            <p className="text-xs text-fg-muted">{data.net_13f_flow_signal} &bull; Short Interest: {data.short_interest_pct_float}%</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-fg-muted">Institutional %</div>
          <div className="text-xl font-mono font-bold text-purple-400">{data.institutional_ownership_pct}%</div>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        {data.holders.map((h: any) => (
          <div key={h.institution} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center">
            <div>
              <div className="font-semibold text-fg-text">{h.institution}</div>
              <div className="text-[10px] text-fg-muted">{h.style}</div>
            </div>
            <div className="text-right font-mono">
              <div className="font-bold text-fg-text">{h.stake_pct}%</div>
              <div className={`text-[10px] ${h.qoq_change_pct >= 0 ? "text-emerald-400" : "text-amber-400"}`}>
                {h.qoq_change_pct >= 0 ? "+" : ""}{h.qoq_change_pct}% QoQ
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EarningsCalendarTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.earningsCalendar(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-amber-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400"><Calendar className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">Earnings Catalyst Calendar &amp; EPS Surprise Tracker</h2>
            <p className="text-xs text-fg-muted">Next Window: {data.next_earnings_window} &bull; Implied Move: &plusmn;{data.implied_move_pct}%</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-mono font-bold">{data.beat_streak}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {data.history.map((q: any) => (
          <div key={q.quarter} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
            <div className="font-bold text-fg-text">{q.quarter}</div>
            <div className="font-mono text-emerald-400 font-bold text-lg mt-1">${q.eps_actual}</div>
            <div className="text-[10px] text-fg-muted">Est: ${q.eps_est} (+{q.surprise_pct}% Beat)</div>
            <div className="text-[10px] text-blue-300 mt-1">Rev: ${q.rev_b}B</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MultiYearExplorerTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.multiYear(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-emerald-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"><LineChart className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
              5-Year Multi-Year Financial &amp; CAGR Explorer
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${data.data_provenance?.includes("Verified") ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-amber-500/20 text-amber-300 border border-amber-500/30"}`}>
                {data.data_provenance || "Filing-Anchored"}
              </span>
            </h2>
            <p className="text-xs text-fg-muted">CAGR Revenue: <strong className="text-emerald-400 font-mono">{data.rev_cagr_4yr_pct}%</strong> &bull; CAGR FCF: <strong className="text-blue-400 font-mono">{data.fcf_cagr_4yr_pct}%</strong></p>
          </div>
          <button
            onClick={() => downloadCsv(`multi-year-${reportId.slice(0, 8)}.csv`, data.series)}
            className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-fg-muted hover:text-fg-text flex items-center gap-1 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Inline SVG Dual-Bar Chart (Revenue vs FCF) */}
      {(() => {
        const s = data.series || [];
        const maxVal = Math.max(1, ...s.map((x: any) => x.revenue_b));
        return (
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 mb-4">
            <div className="flex items-center justify-between text-[10px] text-fg-muted mb-2">
              <span>Revenue vs. Free Cash Flow ($B)</span>
              <span className="flex gap-3">
                <span className="text-blue-400">&#9632; Revenue</span>
                <span className="text-emerald-400">&#9632; Free Cash Flow</span>
              </span>
            </div>
            <svg viewBox="0 0 420 90" className="w-full h-24">
              {s.map((row: any, i: number) => {
                const gx = 35 + i * (360 / Math.max(1, s.length));
                const revH = Math.max(4, (row.revenue_b / maxVal) * 60);
                const fcfH = Math.max(4, (row.fcf_b / maxVal) * 60);
                return (
                  <g key={row.year}>
                    <rect x={gx} y={70 - revH} width="16" height={revH} rx="2" fill="#3b82f6" />
                    <rect x={gx + 18} y={70 - fcfH} width="16" height={fcfH} rx="2" fill="#10b981" />
                    <text x={gx + 17} y="84" textAnchor="middle" fill="#94a3b8" fontSize="9">{row.year}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        );
      })()}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse font-mono">
          <thead>
            <tr className="border-b border-slate-800 text-fg-muted uppercase font-sans">
              <th className="py-2 px-3">Fiscal Year</th>
              <th className="py-2 px-3">Revenue ($B)</th>
              <th className="py-2 px-3">EBITDA ($B)</th>
              <th className="py-2 px-3">Free Cash Flow ($B)</th>
              <th className="py-2 px-3 text-right">EBITDA Margin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {data.series.map((s: any) => (
              <tr key={s.year} className="hover:bg-white/[0.02]">
                <td className="py-2.5 px-3 font-bold text-fg-text">{s.year}</td>
                <td className="py-2.5 px-3 text-fg-text">${s.revenue_b}B</td>
                <td className="py-2.5 px-3 text-blue-400">${s.ebitda_b}B</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">${s.fcf_b}B</td>
                <td className="py-2.5 px-3 text-right text-fg-muted">{s.ebitda_margin_pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
