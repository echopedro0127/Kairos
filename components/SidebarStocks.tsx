"use client";

import { useMemo } from "react";

import { weeklyStockTrends } from "@/data/stocks";
import { StockTrendData } from "@/lib/types";

function pickRandomStocks(stocks: StockTrendData[], count: number) {
  const shuffled = [...stocks].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function buildSparklinePoints(prices: number[]) {
  const width = 120;
  const height = 42;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  return prices
    .map((price, index) => {
      const x = (index / (prices.length - 1)) * width;
      const y = height - ((price - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");
}

function formatChange(prices: number[]) {
  const start = prices[0];
  const end = prices[prices.length - 1];
  const change = ((end - start) / start) * 100;
  const sign = change >= 0 ? "+" : "";
  return `${sign}${change.toFixed(1)}%`;
}

export function SidebarStocks() {
  const items = useMemo(() => pickRandomStocks(weeklyStockTrends, 3), []);

  return (
    <section className="mt-6 border-t border-[color:var(--line)] pt-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.16em] text-[color:var(--text-soft)]">本周走势</p>
          <h2 className="mt-2 text-lg font-semibold">随机市场观察</h2>
        </div>
        <span className="text-xs text-[color:var(--text-soft)]">近 7 天</span>
      </div>

      <div className="mt-4 space-y-3">
        {items.map((item) => {
          const rising = item.prices[item.prices.length - 1] >= item.prices[0];

          return (
            <article key={item.symbol} className="rounded-[22px] bg-[rgba(255,255,255,0.48)] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{item.symbol}</p>
                  <p className="mt-1 text-xs text-[color:var(--text-soft)]">{item.name}</p>
                </div>
                <div className={`text-sm font-medium ${rising ? "text-[color:var(--sage-deep)]" : "text-[#9c6955]"}`}>
                  {formatChange(item.prices)}
                </div>
              </div>
              <div className="mt-3">
                <svg viewBox="0 0 120 42" className="h-11 w-full overflow-visible">
                  <polyline
                    fill="none"
                    stroke={rising ? "#6e8567" : "#b07a67"}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={buildSparklinePoints(item.prices)}
                  />
                </svg>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
