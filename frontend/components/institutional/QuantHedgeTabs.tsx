"use client";
import { useState } from "react";
import { institutional } from "@/lib/api";
import { useInstitutionalData } from "./useInstitutionalData";
import { AlertTriangle, Brain, Loader2, Newspaper, Scale, ShieldAlert, Sliders, UserCheck } from "lucide-react";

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
    return <div className="glass-card p-10 flex justify-center"><Loader2 className="w-6 h-6 text-purple-400 animate-spin" /></div>;
  }
  return null;
}

export function PortfolioVarTab({ reportId }: { reportId: string }) {
  const [notional, setNotional] = useState(100);
  const [horizon, setHorizon] = useState(21);
  const [confidence, setConfidence] = useState(95);
  const [beta, setBeta] = useState(1.15);

  const { data, loading, error } = useInstitutionalData(
    () => institutional.portfolioVar(reportId, { notional_m: notional, horizon_days: horizon, confidence_pct: confidence, portfolio_beta: beta }),
    [reportId, notional, horizon, confidence, beta]
  );

  return (
    <div className="glass-card p-6 border border-violet-500/30 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400"><ShieldAlert className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">Portfolio VaR, Cornish-Fisher CVaR &amp; Stress Regimes</h2>
            <p className="text-xs text-fg-muted">Interactive position sizing, Basel horizon, and tail-risk drawdown modeling.</p>
          </div>
        </div>
        {loading && <Loader2 className="w-4 h-4 text-violet-400 animate-spin shrink-0" />}
      </div>

      {/* Interactive Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-900/80 border border-slate-800 mb-4 text-xs">
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted flex items-center gap-1"><Sliders className="w-3 h-3" /> Position Size</span><span className="font-mono font-bold text-violet-300">${notional}M</span></div>
          <input type="range" min={10} max={500} step={10} value={notional} onChange={(e) => setNotional(parseInt(e.target.value, 10))} className="w-full accent-violet-500" />
        </div>
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted">Horizon</span><span className="font-mono font-bold text-blue-300">{horizon}d</span></div>
          <select value={horizon} onChange={(e) => setHorizon(parseInt(e.target.value, 10))} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-fg-text">
            <option value={1}>1-Day Daily VaR</option>
            <option value={10}>10-Day Basel Standard</option>
            <option value={21}>21-Day (1-Month)</option>
            <option value={252}>252-Day (1-Year)</option>
          </select>
        </div>
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted">Confidence</span><span className="font-mono font-bold text-amber-300">{confidence}%</span></div>
          <select value={confidence} onChange={(e) => setConfidence(parseInt(e.target.value, 10))} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-fg-text">
            <option value={95}>95% Confidence</option>
            <option value={99}>99% Extreme Tail</option>
          </select>
        </div>
        <div>
          <div className="flex justify-between mb-1"><span className="text-fg-muted">Portfolio Beta (&beta;)</span><span className="font-mono font-bold text-emerald-300">{beta.toFixed(2)}</span></div>
          <input type="range" min={0.5} max={2.0} step={0.05} value={beta} onChange={(e) => setBeta(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
        </div>
      </div>

      {error && <StatusView loading={false} error={error} />}
      {data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] text-fg-muted">Tail-Adjusted VaR ({confidence}%)</div>
              <div className="text-xl font-mono font-bold text-amber-400 mt-1">-{data.var_tail_adjusted_pct}% (${data.var_dollar_m}M)</div>
              <div className="text-[10px] text-fg-muted">Parametric: -{data.var_parametric_pct}%</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] text-fg-muted">Expected Shortfall (CVaR)</div>
              <div className="text-xl font-mono font-bold text-red-400 mt-1">-{data.cvar_expected_shortfall_pct}% (${data.cvar_dollar_m}M)</div>
              <div className="text-[10px] text-fg-muted">Ann. Vol: {data.annualized_volatility_pct}%</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] text-fg-muted">Sharpe / Sortino</div>
              <div className="text-xl font-mono font-bold text-emerald-400 mt-1">{data.sharpe_ratio} / {data.sortino_ratio}</div>
              <div className="text-[10px] text-fg-muted">Treynor: {data.treynor_ratio}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] text-fg-muted">Expected Annual Return</div>
              <div className="text-xl font-mono font-bold text-blue-400 mt-1">{data.expected_return_pct}%</div>
              <div className="text-[10px] text-fg-muted">vs 4.25% Risk-Free</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="font-bold text-fg-text">Cross-Asset Correlations</div>
              {data.correlations.map((c: any) => (
                <div key={c.asset} className="flex justify-between">
                  <span className="text-fg-muted">{c.asset}</span>
                  <span className="font-mono font-bold text-fg-text">{c.corr}</span>
                </div>
              ))}
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="font-bold text-fg-text">Historical Crisis Drawdown Simulation</div>
              {data.stress_regimes.map((sr: any) => (
                <div key={sr.regime} className="flex justify-between">
                  <span className="text-fg-muted">{sr.regime} ({sr.market_shock_pct}%)</span>
                  <span className="font-mono font-bold text-red-400">-${sr.est_loss_m}M</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function InsiderRadarTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.insiderRadar(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-blue-500/30 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400"><UserCheck className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
              Form 4 Insider Cluster &amp; Material Event Radar
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">{data.data_provenance}</span>
            </h2>
            <p className="text-xs text-fg-muted">Signal: <strong className="text-blue-300">{data.net_signal}</strong> &bull; Cluster Score: <strong className="font-mono text-fg-text">{data.cluster_conviction_score}/100</strong></p>
          </div>
        </div>
        <div className="flex gap-3 text-xs font-mono">
          <span className="text-emerald-400">Buys: ${data.total_buy_value_m}M ({data.buys_count})</span>
          <span className="text-amber-400">Sells: ${data.total_sell_value_m}M ({data.sells_count})</span>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        {data.activities.map((a: any, i: number) => (
          <div key={i} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center gap-3">
            <div>
              <div className="font-semibold text-fg-text">{a.holder_name} <span className="text-[10px] text-fg-muted">({a.holder_category})</span></div>
              <div className="text-[10px] text-fg-muted">{a.date} &bull; {a.shares_traded?.toLocaleString()} shares &bull; <span className="text-blue-300">{a.plan_type}</span></div>
            </div>
            <div className="text-right font-mono shrink-0">
              <span className={`px-2 py-0.5 rounded uppercase text-[10px] font-bold ${a.activity_type === "buy" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>
                {a.activity_type}
              </span>
              <div className="text-[11px] text-fg-text mt-1">${a.value_m}M</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HedgeFundDebateTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.hedgeFundDebate(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-purple-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400"><Brain className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">Multi-Persona AI Hedge Fund Debate</h2>
            <p className="text-xs text-fg-muted">Consensus: <strong className="text-emerald-400">{data.consensus}</strong></p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-fg-muted">Weighted Bull Score</div>
          <div className="text-xl font-mono font-bold text-purple-300">{data.weighted_bull_score}/100</div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {data.personas.map((p: any) => (
          <div key={p.lens} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex justify-between items-center gap-2">
              <span className="font-bold text-fg-text">{p.lens}</span>
              <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono text-[10px] font-bold">{p.stance} ({p.conviction}%)</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono text-cyan-300 bg-black/25 px-2.5 py-1 rounded">
              <span>{p.key_metric}</span>
              <span>{p.target_multiple}</span>
            </div>
            <p className="text-fg-muted leading-relaxed">{p.thesis}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GaapNormalizerTab({ reportId }: { reportId: string }) {
  const [sourceStd, setSourceStd] = useState<"Ind-AS / IFRS" | "US GAAP">("Ind-AS / IFRS");
  const { data, loading, error } = useInstitutionalData(() => institutional.gaapNormalizer(reportId, sourceStd), [reportId, sourceStd]);

  return (
    <div className="glass-card p-6 border border-emerald-500/30 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"><Scale className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text">Ind-AS / IFRS &harr; US-GAAP Accounting Normalizer</h2>
            <p className="text-xs text-fg-muted">Cross-border EBITDA, Net Income, and Net Leverage reconciliation.</p>
          </div>
        </div>
        <div className="flex gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800 text-xs">
          {["Ind-AS / IFRS", "US GAAP"].map((std) => (
            <button
              key={std}
              onClick={() => setSourceStd(std as any)}
              className={`px-2.5 py-1 rounded font-medium ${sourceStd === std ? "bg-emerald-600 text-white" : "text-fg-muted hover:text-fg-text"}`}
            >
              From {std}
            </button>
          ))}
        </div>
      </div>

      {loading || error || !data ? (
        <StatusView loading={loading} error={error} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] text-fg-muted">Normalized {data.target_standard} EBITDA</div>
              <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">${(data.normalized_ebitda_m / 1000).toFixed(1)}B</div>
              <div className="text-[10px] text-fg-muted">Reported: ${(data.reported_ebitda_m / 1000).toFixed(1)}B ({data.variance_pct >= 0 ? "+" : ""}{data.variance_pct}%)</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] text-fg-muted">Normalized Net Income</div>
              <div className="text-2xl font-mono font-bold text-blue-400 mt-1">${(data.normalized_net_income_m / 1000).toFixed(1)}B</div>
              <div className="text-[10px] text-fg-muted">Reported: ${(data.reported_net_income_m / 1000).toFixed(1)}B</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] text-fg-muted">Adjusted Net Leverage</div>
              <div className="text-2xl font-mono font-bold text-purple-400 mt-1">{data.normalized_net_leverage_x}x</div>
              <div className="text-[10px] text-fg-muted">Reported: {data.reported_net_leverage_x}x</div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            {data.bridges.map((b: any) => (
              <div key={b.rule} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between">
                <span className="text-fg-text">{b.rule}</span>
                <span className={`font-mono font-bold ${b.impact_m >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {b.impact_m >= 0 ? "+" : ""}${b.impact_m}M
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function NewsSentimentTab({ reportId }: { reportId: string }) {
  const { data, loading, error } = useInstitutionalData(() => institutional.newsSentiment(reportId), [reportId]);
  if (loading || error || !data) return <StatusView loading={loading} error={error} />;

  return (
    <div className="glass-card p-6 border border-cyan-500/30 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400"><Newspaper className="w-5 h-5" /></div>
          <div>
            <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
              Live News Sentiment Velocity Tracker
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">{data.data_provenance}</span>
            </h2>
            <p className="text-xs text-fg-muted">{data.event_risk_alert} &bull; Pos: {data.counts.positive} | Neu: {data.counts.neutral} | Neg: {data.counts.negative}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-fg-muted">Weighted Sentiment</div>
          <div className="text-2xl font-mono font-bold text-cyan-400">{data.sentiment_index}/100</div>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        {data.items.map((n: any, i: number) => (
          <div key={i} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-start gap-3">
            <div>
              <div className="font-semibold text-fg-text">{n.headline}</div>
              {n.summary && <div className="text-[11px] text-fg-muted mt-0.5">{n.summary}</div>}
              <div className="text-[10px] text-fg-muted mt-1">{n.source} &bull; Relevance: {(n.relevance_score * 100).toFixed(0)}%</div>
            </div>
            <span className={`px-2 py-0.5 rounded uppercase text-[10px] font-mono font-bold shrink-0 ${n.sentiment === "positive" ? "bg-emerald-500/20 text-emerald-400" : n.sentiment === "negative" ? "bg-red-500/20 text-red-400" : "bg-slate-700 text-fg-muted"}`}>
              {n.sentiment}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
