"use client";
import { useEffect, useState } from "react";
import { institutional } from "@/lib/api";
import { downloadCsv } from "@/lib/exportCsv";
import { Activity, BarChart2, Download, Loader2, MessageSquareWarning, ShieldAlert } from "lucide-react";

export function ContradictionsTab({ reportId }: { reportId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    institutional.contradictions(reportId).then(setData).catch(() => {}).finally(() => setLoading(false));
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
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-fg-text">
                Earnings Call vs. 10-K Contradiction Detector
              </h2>
              <p className="text-xs text-fg-muted mt-0.5">{data.transcript_source}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-fg-muted">Credibility Score</div>
            <div className="text-xl font-mono font-bold text-amber-400">{data.overall_credibility_score}/100</div>
          </div>
        </div>

        <div className="space-y-3">
          {data.items.map((item: any) => (
            <div key={item.topic} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-fg-text">{item.topic}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${item.severity === "High" ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-300"}`}>
                  {item.severity} Variance &bull; {item.alignment_score}% Aligned
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-blue-950/20 border border-blue-500/20 text-fg-muted">
                <strong className="text-blue-300">Call Claim: </strong>{item.call_claim}
              </div>
              <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-500/20 text-fg-muted">
                <strong className="text-amber-300">10-K Footnote Reality: </strong>{item.filing_reality}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PeerCompsTab({ reportId }: { reportId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    institutional.peerComps(reportId).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [reportId]);

  if (loading) {
    return (
      <div className="glass-card p-10 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="glass-card p-6 border border-purple-500/30 bg-gradient-to-br from-purple-950/20 via-slate-900/60 to-transparent">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-fg-text">
                Automated Peer Comps &amp; &ldquo;Football Field&rdquo; Matrix
              </h2>
              <p className="text-xs text-fg-muted mt-0.5">
                Peer Median EV/EBITDA: <strong className="text-purple-300 font-mono">{data.peer_median_ev_ebitda}x</strong>
              </p>
            </div>
          </div>
          <button
            onClick={() => downloadCsv(`peer-comps-${reportId.slice(0, 8)}.csv`, data.peers)}
            className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-purple-400 text-fg-muted hover:text-fg-text flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        <div className="overflow-x-auto mb-5">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-fg-muted uppercase">
                <th className="py-2 px-3">Company</th>
                <th className="py-2 px-3">EV/EBITDA</th>
                <th className="py-2 px-3">EV/Rev</th>
                <th className="py-2 px-3">P/E</th>
                <th className="py-2 px-3">FCF Yield</th>
                <th className="py-2 px-3">Net Debt/EBITDA</th>
                <th className="py-2 px-3 text-right">Op Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {data.peers.map((p: any) => (
                <tr key={p.ticker} className={p.is_target ? "bg-purple-500/10 font-bold text-fg-text" : "text-fg-muted"}>
                  <td className="py-2.5 px-3 font-sans">{p.company}</td>
                  <td className="py-2.5 px-3">{p.ev_ebitda}x</td>
                  <td className="py-2.5 px-3">{p.ev_rev}x</td>
                  <td className="py-2.5 px-3">{p.pe}x</td>
                  <td className="py-2.5 px-3 text-emerald-400">{p.fcf_yield}%</td>
                  <td className="py-2.5 px-3">{p.net_debt_ebitda}x</td>
                  <td className="py-2.5 px-3 text-right">{p.op_margin}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Football Field Valuation Range Bars */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="text-xs font-bold text-fg-text">Valuation &ldquo;Football Field&rdquo; Range ($ Billions EV)</div>
          {data.football_field.map((ff: any) => {
            const leftPct = Math.min(80, Math.max(5, (ff.low_b / 4500) * 100));
            const widthPct = Math.max(10, ((ff.high_b - ff.low_b) / 4500) * 100);
            return (
              <div key={ff.method} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-fg-muted">{ff.method}</span>
                  <span className="font-mono text-fg-text">${ff.low_b}B &ndash; ${ff.high_b}B</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-800 relative overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MonteCarloWarRoomTab({ reportId }: { reportId: string }) {
  const [volatility, setVolatility] = useState(28);
  const [rateShock, setRateShock] = useState(200);
  const [demandShock, setDemandShock] = useState(-8);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    institutional
      .monteCarlo(reportId, {
        volatility_pct: volatility,
        rate_shock_bps: rateShock,
        demand_shock_pct: demandShock,
        simulations: 1000,
      })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reportId, volatility, rateShock, demandShock]);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="glass-card p-6 border border-red-500/30 bg-gradient-to-br from-red-950/20 via-slate-900/60 to-transparent">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-fg-text">
                Merton Distance-to-Default &amp; 1,000-Path Monte Carlo War-Room
              </h2>
              <p className="text-xs text-fg-muted mt-0.5">
                Stochastic macro stress simulation across 1,000 randomized volatility and interest-rate paths.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: "Soft Landing", vol: 18, rate: 50, demand: -2 },
              { label: "Stagflation (+400bps)", vol: 36, rate: 400, demand: -14 },
              { label: "2008 Credit Crunch", vol: 58, rate: 550, demand: -28 },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => { setVolatility(p.vol); setRateShock(p.rate); setDemandShock(p.demand); }}
                className="text-[10px] px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-red-400/60 text-fg-muted hover:text-fg-text font-medium transition-all"
              >
                {p.label}
              </button>
            ))}
            {loading && <Loader2 className="w-4 h-4 text-red-400 animate-spin shrink-0" />}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800 mb-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-fg-muted">Macro Volatility (&sigma;)</span>
              <span className="font-mono font-bold text-amber-400">{volatility}%</span>
            </div>
            <input type="range" min={10} max={65} step={2} value={volatility} onChange={(e) => setVolatility(parseInt(e.target.value, 10))} className="w-full accent-amber-500" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-fg-muted">Rate Shock (bps)</span>
              <span className="font-mono font-bold text-purple-400">+{rateShock} bps</span>
            </div>
            <input type="range" min={0} max={600} step={50} value={rateShock} onChange={(e) => setRateShock(parseInt(e.target.value, 10))} className="w-full accent-purple-500" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-fg-muted">Mean Demand Shock</span>
              <span className="font-mono font-bold text-red-400">{demandShock}%</span>
            </div>
            <input type="range" min={-35} max={5} step={1} value={demandShock} onChange={(e) => setDemandShock(parseInt(e.target.value, 10))} className="w-full accent-red-500" />
          </div>
        </div>

        {data && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[11px] text-fg-muted">1-Yr Default Prob (PD)</div>
                <div className={`text-2xl font-mono font-bold mt-1 ${data.pd_1yr_pct > 5 ? "text-red-400" : "text-emerald-400"}`}>
                  {data.pd_1yr_pct}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[11px] text-fg-muted">3-Yr Default Prob (PD)</div>
                <div className={`text-2xl font-mono font-bold mt-1 ${data.pd_3yr_pct > 10 ? "text-amber-400" : "text-emerald-400"}`}>
                  {data.pd_3yr_pct}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[11px] text-fg-muted">Merton Distance-to-Default</div>
                <div className="text-2xl font-mono font-bold text-blue-400 mt-1">{data.distance_to_default_sigma}&sigma;</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[11px] text-fg-muted">Cash Liquidity Runway</div>
                <div className="text-2xl font-mono font-bold text-fg-text mt-1">{data.liquidity_runway_months} mo</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5 text-xs">
              <div className="font-bold text-fg-text flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                1,000-Path Outcome Distribution
              </div>
              {data.distribution_buckets.map((b: any) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-fg-muted">{b.label}</span>
                    <span className="font-mono font-bold text-fg-text">{b.pct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-cyan-400" style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
