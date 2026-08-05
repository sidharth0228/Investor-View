import React from 'react';
import { MetricCard } from '../ui/MetricCard';
import type { PerformanceMetrics } from '../../types/company';

interface PerformanceGridProps {
  data: PerformanceMetrics;
}

export const PerformanceGrid: React.FC<PerformanceGridProps> = React.memo(({ data }) => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-white">Performance & Profitability Ratios</h3>
        <p className="text-xs text-[#808080]">Operating efficiency, growth metrics, and capital return ratios</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3">
        <MetricCard label="Revenue Growth (YoY)" value={data.revenueGrowth} />
        <MetricCard label="EPS Growth (YoY)" value={data.epsGrowth} />
        <MetricCard label="Net Income Growth" value={data.netIncomeGrowth} />
        <MetricCard label="Operating Margin" value={data.operatingMargin} />
        <MetricCard label="Gross Margin" value={data.grossMargin} />
        <MetricCard label="Free Cash Flow (FCF)" value={data.freeCashFlow} />
        <MetricCard label="Return on Equity (ROE)" value={data.roe} />
        <MetricCard label="Return on Assets (ROA)" value={data.roa} />
        <MetricCard label="Return on Invested Capital (ROIC)" value={data.roic} />
        <MetricCard label="Debt to Equity Ratio" value={data.debtToEquity} />
        <MetricCard label="Current Ratio" value={data.currentRatio} />
        <MetricCard label="Quick Ratio" value={data.quickRatio} />
      </div>
    </div>
  );
});

PerformanceGrid.displayName = 'PerformanceGrid';
