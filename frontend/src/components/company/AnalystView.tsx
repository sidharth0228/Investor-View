import React from 'react';
import { Card } from '../ui/Card';
import { MetricCard } from '../ui/MetricCard';
import type { AnalystRatings } from '../../types/company';
import { useCurrency } from '../../context/CurrencyContext';

interface AnalystViewProps {
  data: AnalystRatings;
}

export const AnalystView: React.FC<AnalystViewProps> = React.memo(({ data }) => {
  const { formatCurrency } = useCurrency();
  const totalRatings = data.strongBuy + data.buy + data.hold + data.sell + data.strongSell;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-white">Wall Street Analyst Recommendations</h3>
        <p className="text-xs text-[#808080]">Consensus rating, target prices, and analyst breakdown</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Consensus Rating" value={data.consensus} />
        <MetricCard label="Average Price Target" value={formatCurrency(data.avgTarget)} />
        <MetricCard label="Highest Target" value={formatCurrency(data.highTarget)} />
        <MetricCard label="Lowest Target" value={formatCurrency(data.lowTarget)} />
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
          <h4 className="text-sm font-bold text-white">Analyst Rating Distribution</h4>
          <span className="text-xs text-[#808080] font-semibold">{totalRatings} Analysts Covering</span>
        </div>

        {/* Rating Breakdown Bar */}
        <div className="space-y-3">
          <div className="flex justify-between text-xs text-[#808080]">
            <span className="text-[#22C55E] font-bold">Strong Buy ({data.strongBuy})</span>
            <span className="text-[#22C55E]">Buy ({data.buy})</span>
            <span className="text-[#EAB308]">Hold ({data.hold})</span>
            <span className="text-[#EF4444]">Sell ({data.sell})</span>
            <span className="text-[#EF4444] font-bold">Strong Sell ({data.strongSell})</span>
          </div>

          <div className="w-full h-3 bg-[#2A2A2A] rounded-full overflow-hidden flex">
            <div style={{ width: `${(data.strongBuy / totalRatings) * 100}%` }} className="bg-[#22C55E] h-full" />
            <div style={{ width: `${(data.buy / totalRatings) * 100}%` }} className="bg-[#4ADE80] h-full" />
            <div style={{ width: `${(data.hold / totalRatings) * 100}%` }} className="bg-[#EAB308] h-full" />
            <div style={{ width: `${(data.sell / totalRatings) * 100}%` }} className="bg-[#F87171] h-full" />
            <div style={{ width: `${(data.strongSell / totalRatings) * 100}%` }} className="bg-[#EF4444] h-full" />
          </div>
        </div>
      </Card>
    </div>
  );
});

AnalystView.displayName = 'AnalystView';
