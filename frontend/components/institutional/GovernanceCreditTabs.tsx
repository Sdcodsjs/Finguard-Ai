"use client";
import { useState } from "react";
import { institutional } from "@/lib/api";
import { useInstitutionalData } from "./useInstitutionalData";
import { AlertTriangle, Award, Building, Landmark, Leaf, Loader2, Users } from "lucide-react";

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
    return <div className="glass-card p-10 flex justify-center"><Loader2 className="w-6 h-6 text-indigo-400 animate-spin" /></div>;
  }
  return null;
}

export function TaxAuditTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.taxAudit(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-indigo-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400"><Landmark className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">Tax Haven, ETR &amp; OECD Pillar Two Audit</h2>
          <p className="text-xs text-fg-muted">{data.verdict}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">GAAP Effective Tax Rate</div>
          <div className="text-2xl font-mono font-bold text-indigo-400 mt-1">{data.gaap_etr_pct}%</div>
          <div className="text-[10px] text-fg-muted">Statutory: {data.statutory_rate_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Cash Tax Rate</div>
          <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">{data.cash_tax_rate_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Annual Tax Shield</div>
          <div className="text-2xl font-mono font-bold text-fg-text mt-1">${data.annual_tax_shield_b}B</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Pillar Two Gap (15%)</div>
          <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">{data.pillar_two_exposure_pct}%</div>
        </div>
      </div>
    </div>
  );
}

export function MaImpairmentTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.maImpairment(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-rose-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400"><Building className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">M&amp;A Synergy &amp; Goodwill Impairment Stress-Test</h2>
          <p className="text-xs text-fg-muted">{data.impairment_risk}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Goodwill on Balance Sheet</div>
          <div className="text-2xl font-mono font-bold text-fg-text mt-1">${data.goodwill_b}B</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Intangibles (PPA)</div>
          <div className="text-2xl font-mono font-bold text-purple-400 mt-1">${data.intangibles_b}B</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">(GW + Intang.) / Equity</div>
          <div className="text-2xl font-mono font-bold text-amber-400 mt-1">{data.gw_to_equity_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">30% Write-Down Equity Hit</div>
          <div className="text-2xl font-mono font-bold text-rose-400 mt-1">-${data.shock_30pct_equity_hit_b}B</div>
        </div>
      </div>
    </div>
  );
}

export function ExecCompTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.execComp(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-purple-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400"><Users className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">Executive Compensation &amp; Insider Alignment Audit</h2>
            <p className="text-xs text-fg-muted">Performance-linked pay mix and SBC dilution vs. cash flow.</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-fg-muted">Alignment Score</div>
          <div className="text-2xl font-mono font-bold text-emerald-400">{data.insider_alignment_score}/100</div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">CEO Total Compensation</div>
          <div className="text-xl font-mono font-bold text-fg-text mt-1">${data.ceo_total_comp_m}M</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Performance-Linked Mix</div>
          <div className="text-xl font-mono font-bold text-emerald-400 mt-1">{data.performance_linked_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">SBC / Operating Cash Flow</div>
          <div className="text-xl font-mono font-bold text-blue-400 mt-1">{data.sbc_to_ocf_pct}%</div>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        {data.flags.map((f: any) => (
          <div key={f.item} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center">
            <div><div className="font-semibold text-fg-text">{f.item}</div><div className="text-fg-muted">{f.detail}</div></div>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">{f.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CreditRatingTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.creditRating(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-blue-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400"><Award className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">Synthetic Credit Rating &amp; Bond Spread Estimator</h2>
          <p className="text-xs text-fg-muted">Maps interest coverage &amp; net leverage to implied S&amp;P/Moody&apos;s rating.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-blue-500/30">
          <div className="text-[11px] text-blue-300">Implied Credit Rating</div>
          <div className="text-3xl font-mono font-bold text-emerald-400 mt-1">{data.synthetic_rating}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Credit Default Spread</div>
          <div className="text-2xl font-mono font-bold text-fg-text mt-1">+{data.credit_spread_bps} bps</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Implied Cost of Debt</div>
          <div className="text-2xl font-mono font-bold text-blue-400 mt-1">{data.implied_cost_of_debt_pct}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[11px] text-fg-muted">Interest Coverage</div>
          <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">{data.interest_coverage_x}x</div>
        </div>
      </div>
    </div>
  );
}

export function CarbonStressTab({ reportId }: { reportId: string }) {
  const [price, setPrice] = useState(85);
  const { data, error } = useInstitutionalData(
    () => institutional.carbonStress(reportId, { carbon_price_usd: price }),
    [reportId, price]
  );

  return (
    <div className="glass-card p-6 border border-emerald-500/30 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"><Leaf className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-fg-text">ESG Carbon Price &amp; Stranded Asset Stress-Test</h2>
          <p className="text-xs text-fg-muted">Models Scope 1, 2 &amp; 3 carbon tax pass-through on operating margin.</p>
        </div>
      </div>
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 mb-4 text-xs">
        <div className="flex justify-between mb-1">
          <span className="text-fg-muted">Carbon Tax Scenario ($ / tCO2e)</span>
          <span className="font-mono font-bold text-emerald-400">${price}/t</span>
        </div>
        <input type="range" min={25} max={250} step={5} value={price} onChange={(e) => setPrice(parseInt(e.target.value, 10))} className="w-full accent-emerald-500" />
      </div>
      {error && <div className="text-xs text-red-400">{error}</div>}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Direct Carbon Liability</div>
            <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">${data.direct_carbon_cost_m}M</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Scope 3 Pass-Through</div>
            <div className="text-2xl font-mono font-bold text-amber-400 mt-1">${data.supply_chain_pass_through_m}M</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">EBIT Margin Drag</div>
            <div className="text-2xl font-mono font-bold text-fg-text mt-1">-{data.ebit_margin_drag_pct}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-fg-muted">Transition Readiness</div>
            <div className="text-xs font-semibold text-emerald-300 mt-1.5">{data.transition_readiness}</div>
          </div>
        </div>
      )}
    </div>
  );
}
