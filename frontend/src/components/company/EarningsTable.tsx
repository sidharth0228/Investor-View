import React from 'react';
import { Card } from '../ui/Card';
import { Calendar } from 'lucide-react';
import type { EarningsData } from '../../types/company';

interface EarningsTableProps {
  data: EarningsData;
}

export const EarningsTable: React.FC<EarningsTableProps> = React.memo(({ data }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">Quarterly Earnings Performance</h3>
          <p className="text-xs text-[#808080]">Revenue vs estimates and quarterly EPS surprise percentages</p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#171717] border border-[#2A2A2A] text-xs font-semibold text-white self-start sm:self-auto">
          <Calendar className="w-3.5 h-3.5 text-[#B3B3B3]" />
          <span>Upcoming Earnings Date: <span className="text-[#22C55E]">{data.upcomingDate}</span></span>
        </div>
      </div>

      <Card className="space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#808080]">
                <th className="py-2 px-3 font-semibold">Fiscal Quarter</th>
                <th className="py-2 px-3 font-semibold text-right">Actual Revenue</th>
                <th className="py-2 px-3 font-semibold text-right">Estimated Revenue</th>
                <th className="py-2 px-3 font-semibold text-right">Actual EPS</th>
                <th className="py-2 px-3 font-semibold text-right">Estimated EPS</th>
                <th className="py-2 px-3 font-semibold text-right">Surprise %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A2A]/40 text-white">
              {data.quarterly.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#222222]/50 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-white">{row.quarter}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#B3B3B3]">{row.revenue}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#808080]">{row.estimate}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-white">${row.eps.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#808080]">${row.epsEstimate.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#22C55E]">{row.surprisePercent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
});

EarningsTable.displayName = 'EarningsTable';
