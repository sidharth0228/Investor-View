import React from 'react';
import { Card } from '../ui/Card';
import { MetricCard } from '../ui/MetricCard';
import type { DividendInfo } from '../../types/company';

interface DividendCardProps {
  data: DividendInfo;
}

export const DividendCard: React.FC<DividendCardProps> = React.memo(({ data }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-white">Dividend Distribution & History</h3>
        <p className="text-xs text-[#808080]">Annualized dividend yields, payout ratios, and recent cash distribution events</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="Dividend Yield" value={data.dividendYield} />
        <MetricCard label="Annual Dividend Rate" value={data.dividendRate} />
        <MetricCard label="Payout Ratio" value={data.payoutRatio} />
        <MetricCard label="Ex-Dividend Date" value={data.exDividendDate} />
      </div>

      <Card className="space-y-3">
        <h4 className="text-sm font-bold text-white border-b border-[#2A2A2A] pb-2">Recent Dividend History</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#808080]">
                <th className="py-2 px-3 font-semibold">Ex-Dividend Date</th>
                <th className="py-2 px-3 font-semibold text-right">Cash Amount per Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A2A]/40 text-white">
              {data.history.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#222222]/50 transition-colors">
                  <td className="py-2.5 px-3 font-medium text-white">{row.date}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#22C55E]">${row.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
});

DividendCard.displayName = 'DividendCard';
