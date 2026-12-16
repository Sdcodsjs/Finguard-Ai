"use client";
import { useEffect, useState } from "react";
import { institutional } from "@/lib/api";
import { Calculator, Loader2, Sliders, TrendingUp } from "lucide-react";

interface Props {
  reportId: string;
}

export function DcfValuationTab({ reportId }: Props) {
  const [wacc, setWacc] = useState(9.0);
  const [termG, setTermG] = useState(3.0);
  const [opMargin, setOpMargin] = useState(31.0);
  const [revCagr, setRevCagr] = useState(7.5);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    institutional
      .dcf(reportId, {
        wacc_pct: wacc,
        terminal_growth_pct: termG,
        operating_margin_pct: opMargin,
        revenue_cagr_pct: revCagr,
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
  }, [reportId, wacc, termG, opMargin, revCagr]);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="glass-card p-6 border border-blue-500/30 bg-gradient-to-br from-blue-950/20 via-slate-900/60 to-transparent">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-fg-text flex items-center gap-2">
                Reverse-DCF &amp; 5&times;5 WACC Sensitivity Engine
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-mono border border-blue-500/40">
                  Expectations Investing
                </span>
              </h2>
              <p className="text-xs text-fg-muted mt-0.5">
                Solves the exact 10-year FCF CAGR implied by market cap alongside a live WACC vs. Terminal Growth matrix.
              </p>
            </div>
          </div>
          {loading && <Loader2 className="w-4 h-4 text-blue-400 animate-spin shrink-0" />}
        </div>

        {/* Interactive Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800 mb-4">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-fg-muted flex items-center gap-1"><Sliders className="w-3 h-3" /> WACC</span>
              <span className="font-mono font-bold text-blue-400">{wacc.toFixed(1)}%</span>
            </div>
            <input type="range" min={6.5} max={13.5} step={0.5} value={wacc} onChange={(e) => setWacc(parseFloat(e.target.value))} className="w-full accent-blue-500" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-fg-muted">Terminal Growth (g)</span>
              <span className="font-mono font-bold text-emerald-400">{termG.toFixed(1)}%</span>
            </div>
            <input type="range" min={1.5} max={4.5} step={0.5} value={termG} onChange={(e) => setTermG(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-fg-muted">Operating Margin</span>
              <span className="font-mono font-bold text-purple-400">{opMargin.toFixed(1)}%</span>
            </div>
            <input type="range" min={15} max={42} step={1} value={opMargin} onChange={(e) => setOpMargin(parseFloat(e.target.value))} className="w-full accent-purple-500" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-fg-muted">10-Yr Revenue CAGR</span>
              <span className="font-mono font-bold text-cyan-400">{revCagr.toFixed(1)}%</span>
            </div>
            <input type="range" min={2} max={18} step={0.5} value={revCagr} onChange={(e) => setRevCagr(parseFloat(e.target.value))} className="w-full accent-cyan-500" />
          </div>
        </div>

        {/* Summary KPI Strip */}
        {data && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-5">
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[11px] text-fg-muted">DCF Intrinsic Equity Value</div>
                <div className="text-xl font-mono font-bold text-fg-text mt-1">
                  ${(data.equity_value_m / 1000).toFixed(1)}B
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[11px] text-fg-muted">Implied Upside / (Downside)</div>
                <div className={`text-xl font-mono font-bold mt-1 ${data.upside_pct >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {data.upside_pct >= 0 ? "+" : ""}{data.upside_pct}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[11px] text-fg-muted">Reverse-DCF Implied CAGR</div>
                <div className="text-xl font-mono font-bold text-amber-400 mt-1">
                  {data.implied_10yr_cagr_pct}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[11px] text-fg-muted">Expectations Verdict</div>
                <div className="text-xs font-semibold text-cyan-300 mt-1.5 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  {data.expectations_verdict}
                </div>
              </div>
            </div>

            {/* 5x5 Sensitivity Grid */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 overflow-x-auto">
              <div className="text-xs font-bold text-fg-text mb-3">
                5&times;5 Valuation Sensitivity Matrix (WACC % vs. Terminal Growth %)
              </div>
              <table className="w-full text-center text-xs font-mono border-collapse">
                <thead>
                  <tr className="text-fg-muted border-b border-slate-800">
                    <th className="py-2 px-2 text-left">WACC \ g</th>
                    {data.g_steps.map((g: number) => (
                      <th key={g} className="py-2 px-2">{g.toFixed(1)}%</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.sensitivity_grid.map((row: any[], rIdx: number) => (
                    <tr key={rIdx} className="border-b border-slate-800/50">
                      <td className="py-2 px-2 text-left font-bold text-fg-muted">
                        {data.wacc_steps[rIdx].toFixed(1)}%
                      </td>
                      {row.map((cell: any, cIdx: number) => {
                        const isCenter = rIdx === 2 && cIdx === 2;
                        const tone =
                          cell.upside_pct >= 10
                            ? "bg-emerald-500/20 text-emerald-300"
                            : cell.upside_pct >= -5
                            ? "bg-blue-500/15 text-blue-300"
                            : "bg-red-500/20 text-red-300";
                        return (
                          <td key={cIdx} className={`py-2 px-2 rounded ${tone} ${isCenter ? "ring-1 ring-white/60 font-bold" : ""}`}>
                            <div>${(cell.equity_value_m / 1000).toFixed(0)}B</div>
                            <div className="text-[10px] opacity-80">{cell.upside_pct >= 0 ? "+" : ""}{cell.upside_pct}%</div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
