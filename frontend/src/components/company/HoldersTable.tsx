import React from 'react';
import { Card } from '../ui/Card';
import type { InstitutionalHolder } from '../../types/company';

interface HoldersTableProps {
  holders: InstitutionalHolder[];
}

export const HoldersTable: React.FC<HoldersTableProps> = React.memo(({ holders }) => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-white">Top Institutional & Major Shareholders</h3>
        <p className="text-xs text-[#808080]">Major fund holdings and institutional ownership percentage</p>
      </div>

      <Card className="space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#808080]">
                <th className="py-2.5 px-3 font-semibold">Institution Name</th>
                <th className="py-2.5 px-3 font-semibold text-right">Shares Held</th>
                <th className="py-2.5 px-3 font-semibold text-right">Portfolio Weight</th>
                <th className="py-2.5 px-3 font-semibold text-right">Market Value</th>
                <th className="py-2.5 px-3 font-semibold text-right">Reporting Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A2A]/40 text-white">
              {holders.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#222222]/50 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-white">{row.institution}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#B3B3B3]">{row.sharesHeld}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#22C55E] font-bold">{row.percentage}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-white">{row.value}</td>
                  <td className="py-2.5 px-3 text-right text-[#808080]">{row.quarter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
});

HoldersTable.displayName = 'HoldersTable';
