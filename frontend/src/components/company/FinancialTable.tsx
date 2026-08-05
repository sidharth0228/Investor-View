import React from 'react';
import { Card } from '../ui/Card';
import type { FinancialsData, FinancialStatementItem } from '../../types/company';

interface FinancialTableProps {
  data: FinancialsData;
}

const TableSection: React.FC<{ title: string; items: FinancialStatementItem[] }> = ({ title, items }) => (
  <Card className="space-y-3">
    <h4 className="text-sm font-bold text-white border-b border-[#2A2A2A] pb-2">{title}</h4>
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-[#2A2A2A] text-[#808080]">
            <th className="py-2 px-3 font-semibold">Financial Metric</th>
            <th className="py-2 px-3 font-semibold text-right">2024</th>
            <th className="py-2 px-3 font-semibold text-right">2023</th>
            <th className="py-2 px-3 font-semibold text-right">2022</th>
            <th className="py-2 px-3 font-semibold text-right">2021</th>
            <th className="py-2 px-3 font-semibold text-right">2020</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#2A2A2A]/40 text-white">
          {items.map((row, idx) => (
            <tr key={idx} className="hover:bg-[#222222]/50 transition-colors">
              <td className="py-2.5 px-3 font-medium text-white">{row.metric}</td>
              <td className="py-2.5 px-3 text-right font-mono text-[#B3B3B3]">{row.year1}</td>
              <td className="py-2.5 px-3 text-right font-mono text-[#808080]">{row.year2}</td>
              <td className="py-2.5 px-3 text-right font-mono text-[#808080]">{row.year3}</td>
              <td className="py-2.5 px-3 text-right font-mono text-[#808080]">{row.year4}</td>
              <td className="py-2.5 px-3 text-right font-mono text-[#808080]">{row.year5}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
);

export const FinancialTable: React.FC<FinancialTableProps> = React.memo(({ data }) => {
  return (
    <div className="space-y-6">
      <TableSection title="Income Statement (Annual)" items={data.incomeStatement} />
      <TableSection title="Balance Sheet (Annual)" items={data.balanceSheet} />
      <TableSection title="Cash Flow Statement (Annual)" items={data.cashFlow} />
    </div>
  );
});

FinancialTable.displayName = 'FinancialTable';
