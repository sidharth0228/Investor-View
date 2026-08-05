import React from 'react';
import { Card } from '../ui/Card';
import type { InsiderTransaction } from '../../types/company';

interface InsidersTableProps {
  transactions: InsiderTransaction[];
}

export const InsidersTable: React.FC<InsidersTableProps> = React.memo(({ transactions }) => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-white">Insider Trading Activity</h3>
        <p className="text-xs text-[#808080]">Recent executive and director buy/sell transactions</p>
      </div>

      <Card className="space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#808080]">
                <th className="py-2.5 px-3 font-semibold">Insider Name</th>
                <th className="py-2.5 px-3 font-semibold">Position</th>
                <th className="py-2.5 px-3 font-semibold">Type</th>
                <th className="py-2.5 px-3 font-semibold text-right">Shares</th>
                <th className="py-2.5 px-3 font-semibold text-right">Share Price</th>
                <th className="py-2.5 px-3 font-semibold text-right">Total Value</th>
                <th className="py-2.5 px-3 font-semibold text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A2A]/40 text-white">
              {transactions.map((row, idx) => {
                const isBuy = row.transactionType.toLowerCase() === 'buy';
                return (
                  <tr key={idx} className="hover:bg-[#222222]/50 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-white">{row.insiderName}</td>
                    <td className="py-2.5 px-3 text-[#B3B3B3]">{row.position}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isBuy ? 'bg-[#22C55E]/10 text-[#22C55E]' : 'bg-[#EF4444]/10 text-[#EF4444]'
                      }`}>
                        {row.transactionType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#B3B3B3]">{row.shares}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#808080]">{row.price}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{row.value}</td>
                    <td className="py-2.5 px-3 text-right text-[#808080]">{row.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
});

InsidersTable.displayName = 'InsidersTable';
