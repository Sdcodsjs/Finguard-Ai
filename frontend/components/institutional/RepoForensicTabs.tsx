"use client";
import { institutional } from "@/lib/api";
import { useInstitutionalData } from "./useInstitutionalData";
import { AlertTriangle, Award, Calculator, Loader2, ShieldCheck } from "lucide-react";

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

export function ForensicCalculatorTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.forensicCalculator(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-red-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400"><ShieldCheck className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">5-Component Altman Z-Score &amp; Sloan Accrual Calculator</h2>
            <p className="text-xs text-fg-muted">{data.altman_zone} &bull; {data.accrual_verdict}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-fg-muted">Altman Z-Score</div>
          <div className="text-2xl font-mono font-bold text-emerald-400">{data.altman_z_score}</div>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        {data.components.map((c: any) => (
          <div key={c.code} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center">
            <div>
              <span className="font-mono font-bold text-blue-400 mr-2">{c.code}</span>
              <span className="text-fg-text">{c.name}</span>
            </div>
            <div className="font-mono text-right">
              <span className="text-fg-muted mr-3">{c.weight} &times; {c.value}</span>
              <span className="font-bold text-emerald-400">= {c.weighted}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResidualIncomeTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.residualIncome(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-emerald-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"><Calculator className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">Residual Income &amp; Justified P/B Valuation Model</h2>
          <p className="text-xs text-fg-muted">Excess ROE Spread: <strong className="text-emerald-400 font-mono">+{data.excess_roe_spread_pct}%</strong> (ROE {data.roe_pct}% vs Ke {data.cost_of_equity_pct}%)</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Annual Residual Income</div>
          <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">${data.annual_residual_income_b}B</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Justified P/B Multiple</div>
          <div className="text-2xl font-mono font-bold text-blue-400 mt-1">{data.justified_pb_x}x</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">5-Yr RI Equity Value</div>
          <div className="text-2xl font-mono font-bold text-purple-400 mt-1">${data.intrinsic_ri_equity_b}B</div>
        </div>
      </div>
    </div>
  );
}

export function SectorBenchmarkTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.sectorBenchmark(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-cyan-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400"><Award className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">Sector Benchmark Percentile Ranker ({data.sector})</h2>
            <p className="text-xs text-fg-muted">Module 7/8 Institutional Peer Ranking from Extracted Ratios</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-fg-muted">Overall Percentile</div>
          <div className="text-2xl font-mono font-bold text-cyan-400">{data.overall_percentile}th</div>
        </div>
      </div>
      <div className="space-y-3 text-xs">
        {data.benchmarks.map((b: any) => (
          <div key={b.metric} className="space-y-1">
            <div className="flex justify-between">
              <span className="text-fg-text font-medium">{b.metric}</span>
              <span className="font-mono text-fg-muted">Company: <strong className="text-fg-text">{b.company_val}</strong> | Median: {b.sector_median} ({b.percentile}th pct)</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-cyan-400" style={{ width: `${b.percentile}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
