"use client";
import { useState } from "react";
import { institutional } from "@/lib/api";
import { useInstitutionalData } from "./useInstitutionalData";
import { AlertTriangle, Briefcase, DollarSign, Globe, Loader2, Percent, ShieldCheck } from "lucide-react";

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

export function DupontRoeTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.dupont(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-blue-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400"><Percent className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">DuPont 5-Factor ROE Decomposition</h2>
            <p className="text-xs text-fg-muted">Primary Driver: <strong className="text-blue-300">{data.primary_driver}</strong></p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-fg-muted">Decomposed ROE</div>
          <div className="text-2xl font-mono font-bold text-emerald-400">{data.roe_pct}%</div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {data.factors.map((f: any) => (
          <div key={f.name} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">{f.name}</div>
            <div className="text-xl font-mono font-bold text-fg-text mt-1">{f.value}</div>
            <div className="text-[10px] text-blue-300 mt-0.5">{f.driver}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LboScreenerTab({ reportId }: { reportId: string }) {
  const [entryMult, setEntryMult] = useState(16);
  const [debtLev, setDebtLev] = useState(5.0);
  const [exitMult, setExitMult] = useState(16);
  const { data, error } = useInstitutionalData(
    () => institutional.lbo(reportId, { entry_multiple: entryMult, debt_to_ebitda: debtLev, exit_multiple: exitMult, holding_years: 5 }),
    [reportId, entryMult, debtLev, exitMult]
  );

  return (
    <div className="glass-card p-6 border border-purple-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400"><Briefcase className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">LBO Debt-Capacity &amp; Sponsor IRR Deal Screener</h2>
          <p className="text-xs text-fg-muted">5-year private equity leveraged buyout model with interactive entry/exit multiples.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800 mb-4 text-xs">
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted">Entry Multiple</span><span className="font-mono font-bold text-purple-400">{entryMult}x</span></div>
          <input type="range" min={8} max={24} step={1} value={entryMult} onChange={(e) => setEntryMult(parseInt(e.target.value, 10))} className="w-full accent-purple-500" />
        </div>
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted">Initial Debt / EBITDA</span><span className="font-mono font-bold text-amber-400">{debtLev.toFixed(1)}x</span></div>
          <input type="range" min={2} max={7} step={0.5} value={debtLev} onChange={(e) => setDebtLev(parseFloat(e.target.value))} className="w-full accent-amber-500" />
        </div>
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted">Exit Multiple</span><span className="font-mono font-bold text-emerald-400">{exitMult}x</span></div>
          <input type="range" min={8} max={24} step={1} value={exitMult} onChange={(e) => setExitMult(parseInt(e.target.value, 10))} className="w-full accent-emerald-500" />
        </div>
      </div>

      {error && <div className="text-xs text-red-400">{error}</div>}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Sponsor IRR (5-Yr)</div>
            <div className={`text-2xl font-mono font-bold mt-1 ${data.sponsor_irr_pct >= 20 ? "text-emerald-400" : "text-amber-400"}`}>{data.sponsor_irr_pct}%</div>
            <div className="text-[10px] text-fg-muted">{data.deal_verdict}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Sponsor MOIC</div>
            <div className="text-2xl font-mono font-bold text-purple-400 mt-1">{data.moic}x</div>
            <div className="text-[10px] text-fg-muted">Equity: ${data.sponsor_equity_b}B</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">5-Yr Debt Paydown</div>
            <div className="text-2xl font-mono font-bold text-blue-400 mt-1">${data.debt_paydown_b}B</div>
            <div className="text-[10px] text-fg-muted">Initial Debt: ${data.initial_debt_b}B</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Exit Sponsor Equity</div>
            <div className="text-2xl font-mono font-bold text-fg-text mt-1">${data.exit_equity_b}B</div>
            <div className="text-[10px] text-fg-muted">Entry EV: ${data.entry_ev_b}B</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DividendSafetyTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.dividendSafety(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-emerald-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"><ShieldCheck className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">Dividend &amp; Buyback Coverage Stress-Test</h2>
          <p className="text-xs text-fg-muted">Safety Rating: <strong className="text-emerald-400">{data.safety_rating}</strong></p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">FCF Dividend Payout</div>
          <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">{data.fcf_dividend_payout_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Dividend Coverage</div>
          <div className="text-2xl font-mono font-bold text-blue-400 mt-1">{data.dividend_coverage_x}x</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Total Return / FCF</div>
          <div className="text-2xl font-mono font-bold text-purple-400 mt-1">{data.total_shareholder_payout_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Free Cash Flow</div>
          <div className="text-2xl font-mono font-bold text-fg-text mt-1">${data.fcf_b}B</div>
        </div>
      </div>
    </div>
  );
}

export function UnitEconomicsTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.unitEconomics(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-cyan-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400"><DollarSign className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">Unit Economics &amp; Rule-of-40 Margin Bridge</h2>
          <p className="text-xs text-fg-muted">{data.verdict}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Rule of 40 Score</div>
          <div className="text-2xl font-mono font-bold text-cyan-400 mt-1">{data.rule_of_40_score}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">LTV / CAC Ratio</div>
          <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">{data.ltv_to_cac}x</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">CAC Payback</div>
          <div className="text-2xl font-mono font-bold text-fg-text mt-1">{data.cac_payback_months} mo</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Net Dollar Retention</div>
          <div className="text-2xl font-mono font-bold text-purple-400 mt-1">{data.ndr_proxy_pct}%</div>
        </div>
      </div>
    </div>
  );
}

export function FxCommodityTab({ reportId }: { reportId: string }) {
  const [usdMove, setUsdMove] = useState(5);
  const [commSpike, setCommSpike] = useState(10);
  const { data, error } = useInstitutionalData(
    () => institutional.fxCommodity(reportId, { usd_move_pct: usdMove, commodity_spike_pct: commSpike }),
    [reportId, usdMove, commSpike]
  );

  return (
    <div className="glass-card p-6 border border-amber-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400"><Globe className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">FX &amp; Commodity Margin Sensitivity Matrix</h2>
          <p className="text-xs text-fg-muted">Models unhedged USD appreciation and raw material inflation on EBITDA.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800 mb-4 text-xs">
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted">USD Appreciation Shock</span><span className="font-mono font-bold text-amber-400">+{usdMove}%</span></div>
          <input type="range" min={-10} max={20} step={1} value={usdMove} onChange={(e) => setUsdMove(parseInt(e.target.value, 10))} className="w-full accent-amber-500" />
        </div>
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted">Commodity Input Spike</span><span className="font-mono font-bold text-red-400">+{commSpike}%</span></div>
          <input type="range" min={0} max={35} step={1} value={commSpike} onChange={(e) => setCommSpike(parseInt(e.target.value, 10))} className="w-full accent-red-500" />
        </div>
      </div>

      {error && <div className="text-xs text-red-400">{error}</div>}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Shocked EBITDA</div>
            <div className="text-2xl font-mono font-bold text-fg-text mt-1">${data.shocked_ebitda_b}B</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">FX Translation Drag</div>
            <div className="text-2xl font-mono font-bold text-amber-400 mt-1">-${data.fx_headwind_b}B</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Commodity Drag</div>
            <div className="text-2xl font-mono font-bold text-red-400 mt-1">-${data.commodity_headwind_b}B</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Margin Compression</div>
            <div className="text-2xl font-mono font-bold text-red-300 mt-1">{data.margin_impact_bps} bps</div>
          </div>
        </div>
      )}
    </div>
  );
}
