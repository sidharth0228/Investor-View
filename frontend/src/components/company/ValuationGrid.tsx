import React from 'react';
import { MetricCard } from '../ui/MetricCard';
import type { ValuationMetrics } from '../../types/company';

interface ValuationGridProps {
  data: ValuationMetrics;
}

export const ValuationGrid: React.FC<ValuationGridProps> = React.memo(({ data }) => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-white">Valuation Ratios & Metrics</h3>
        <p className="text-xs text-[#808080]">Market valuation multiples and asset pricing parameters</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        <MetricCard label="P/E Ratio (TTM)" value={data.peRatio ? data.peRatio.toFixed(2) : 'N/A'} />
        <MetricCard label="Forward P/E" value={data.forwardPE ? data.forwardPE.toFixed(2) : 'N/A'} />
        <MetricCard label="PEG Ratio" value={data.pegRatio ? data.pegRatio.toFixed(2) : 'N/A'} />
        <MetricCard label="Price / Book (P/B)" value={data.priceToBook ? data.priceToBook.toFixed(2) : 'N/A'} />
        <MetricCard label="Price / Sales (P/S)" value={data.priceToSales ? data.priceToSales.toFixed(2) : 'N/A'} />
        <MetricCard label="Enterprise Value (EV)" value={data.enterpriseValue} />
        <MetricCard label="EV / Revenue" value={data.evToRevenue ? data.evToRevenue.toFixed(2) : 'N/A'} />
        <MetricCard label="EV / EBITDA" value={data.evToEbitda ? data.evToEbitda.toFixed(2) : 'N/A'} />
        <MetricCard label="Market Capitalization" value={data.marketCap} />
        <MetricCard label="Book Value / Share" value={data.bookValue} />
      </div>
    </div>
  );
});

ValuationGrid.displayName = 'ValuationGrid';
