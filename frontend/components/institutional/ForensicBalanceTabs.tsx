"use client";
import { useEffect, useState } from "react";
import { institutional } from "@/lib/api";
import { AlertTriangle, CheckCircle2, Coins, Layers, Loader2, RefreshCw } from "lucide-react";

export function WorkingCapitalTab({ reportId }: { reportId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    institutional.workingCapital(reportId).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [reportId]);

  if (loading) {
    return (
      <div className="glass-card p-10 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="glass-card p-6 border border-cyan-500/30 bg-gradient-to-br from-cyan-950/20 via-slate-900/60 to-transparent">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
              Working Capital &amp; Cash Conversion Cycle (CCC) Forensics
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/40">
                Channel Stuffing Radar
              </span>
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">{data.ccc_interpretation}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[
            { label: "DSO (Receivables)", val: `${data.current.dso}d`, prior: `${data.prior.dso}d`, color: "text-blue-400" },
            { label: "DIO (Inventory)", val: `${data.current.dio}d`, prior: `${data.prior.dio}d`, color: "text-purple-400" },
            { label: "DPO (Payables)", val: `${data.current.dpo}d`, prior: `${data.prior.dpo}d`, color: "text-amber-400" },
            { label: "Cash Conversion Cycle", val: `${data.current.ccc}d`, prior: `${data.prior.ccc}d`, color: data.current.ccc < 0 ? "text-emerald-400" : "text-fg-text" },
          ].map((m) => (
            <div key={m.label} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] text-fg-muted">{m.label}</div>
              <div className={`text-2xl font-mono font-bold mt-1 ${m.color}`}>{m.val}</div>
              <div className="text-[10px] text-fg-muted mt-0.5">Prior FY: {m.prior}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {data.signals.map((s: any) => (
            <div key={s.title} className={`p-3.5 rounded-xl border ${s.flagged ? "bg-red-950/20 border-red-500/40" : "bg-slate-900/60 border-slate-800"}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-fg-text">{s.title}</span>
                {s.flagged ? <AlertTriangle className="w-4 h-4 text-red-400" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <div className="text-xs font-mono font-semibold text-cyan-300 mb-1">{s.metric}</div>
              <p className="text-[11px] text-fg-muted leading-relaxed">{s.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function OffBalanceSheetTab({ reportId }: { reportId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    institutional.offBalanceSheet(reportId).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [reportId]);

  if (loading) {
    return (
      <div className="glass-card p-10 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="glass-card p-6 border border-amber-500/30 bg-gradient-to-br from-amber-950/20 via-slate-900/60 to-transparent">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
              Off-Balance-Sheet &amp; Footnote Leverage Scanner
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/40">
                ASC 842 / IFRS 16
              </span>
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Captures operating leases, pension deficits, reverse factoring, and SPE guarantees parked in 10-K footnotes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Headline Reported Debt</div>
            <div className="text-2xl font-mono font-bold text-fg-text mt-1">${(data.reported_debt_m / 1000).toFixed(1)}B</div>
            <div className="text-[10px] text-fg-muted mt-0.5">Headline Leverage: {data.headline_leverage_x}x</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Hidden Footnote Obligations</div>
            <div className="text-2xl font-mono font-bold text-amber-400 mt-1">+${(data.hidden_obligations_m / 1000).toFixed(1)}B</div>
            <div className="text-[10px] text-fg-muted mt-0.5">Understatement: +{data.leverage_understatement_x}x</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-amber-500/30">
            <div className="text-[11px] text-amber-300">True Economic Leverage (EBITDAR)</div>
            <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">{data.true_economic_leverage_x}x</div>
            <div className="text-[10px] text-fg-muted mt-0.5">Adj. Debt: ${(data.adjusted_economic_debt_m / 1000).toFixed(1)}B</div>
          </div>
        </div>

        <div className="space-y-2.5">
          {data.items.map((item: any) => (
            <div key={item.category} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-fg-text">{item.category}</div>
                <div className="text-[11px] text-fg-muted">{item.footnote_ref}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono font-bold text-fg-text">${(item.amount_m / 1000).toFixed(2)}B</div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${item.severity === "Critical" || item.severity === "High" ? "bg-red-500/20 text-red-400" : "bg-emerald-500/10 text-emerald-400"}`}>
                  {item.severity}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CapitalAllocationTab({ reportId }: { reportId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    institutional.capitalAllocation(reportId).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [reportId]);

  if (loading) {
    return (
      <div className="glass-card p-10 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="glass-card p-6 border border-emerald-500/30 bg-gradient-to-br from-emerald-950/20 via-slate-900/60 to-transparent">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
              Capital Allocation &amp; ROIC vs. WACC Scorecard
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/40">
                {data.verdict}
              </span>
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Audits value creation spread, buyback efficiency vs. SBC dilution, and M&amp;A goodwill concentration.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">ROIC vs. WACC Spread</div>
            <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">+{data.value_spread_pct}%</div>
            <div className="text-[10px] text-fg-muted">ROIC {data.roic_pct}% | WACC {data.wacc_pct}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Gross Share Buybacks</div>
            <div className="text-2xl font-mono font-bold text-blue-400 mt-1">${(data.buybacks_m / 1000).toFixed(1)}B</div>
            <div className="text-[10px] text-fg-muted">SBC Offset: {data.sbc_offset_ratio_pct}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Net Shareholder Return</div>
            <div className="text-2xl font-mono font-bold text-purple-400 mt-1">${(data.net_shareholder_return_m / 1000).toFixed(1)}B</div>
            <div className="text-[10px] text-fg-muted">After SBC dilution</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Goodwill / Total Assets</div>
            <div className="text-2xl font-mono font-bold text-fg-text mt-1">{data.goodwill_to_assets_pct}%</div>
            <div className="text-[10px] text-emerald-400">Low impairment risk</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="text-xs font-bold text-fg-text">Operating Cash Flow Deployment Breakdown</div>
          {data.ocf_deployment.map((row: any) => (
            <div key={row.bucket} className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-fg-muted">{row.bucket}</span>
                <span className="font-mono font-bold text-fg-text">${(row.amount_m / 1000).toFixed(1)}B ({row.pct}%)</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${row.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
