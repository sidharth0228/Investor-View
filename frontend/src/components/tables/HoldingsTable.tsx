import React from 'react';
import type { PortfolioHolding } from '../../types/portfolio';
import { Badge } from '../ui/Badge';
import { Edit2, Trash2 } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

interface HoldingsTableProps {
  holdings: PortfolioHolding[];
  onEdit?: (holding: PortfolioHolding) => void;
  onDelete?: (holding: PortfolioHolding) => void;
}

export const HoldingsTable: React.FC<HoldingsTableProps> = ({
  holdings,
  onEdit,
  onDelete,
}) => {
  const { formatCurrency } = useCurrency();

  if (!holdings || holdings.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-[#808080]">
        No portfolio holdings found. Click "+ Add to Portfolio" on any company page to add a position.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-[#2A2A2A] text-[#808080]">
            <th className="py-3 px-4 font-semibold">Asset</th>
            <th className="py-3 px-4 font-semibold text-right">Shares</th>
            <th className="py-3 px-4 font-semibold text-right">Avg Buy Price</th>
            <th className="py-3 px-4 font-semibold text-right">Current Price</th>
            <th className="py-3 px-4 font-semibold text-right">Total Value</th>
            <th className="py-3 px-4 font-semibold text-right">Unrealized P&L</th>
            <th className="py-3 px-4 font-semibold text-right">Return %</th>
            <th className="py-3 px-4 font-semibold text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#2A2A2A]/50 text-white">
          {holdings.map((h, index) => {
            const isPos = h.profitLoss >= 0;
            return (
              <tr
                key={h.id || `${h.symbol}-${index}`}
                className="hover:bg-[#171717] transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-white tracking-tight">{h.symbol}</span>
                    <span className="text-[10px] text-[#808080] truncate max-w-[140px]">
                      {h.name}
                    </span>
                  </div>
                </td>

                <td className="py-3 px-4 text-right font-mono text-[#B3B3B3]">
                  {h.shares.toLocaleString()}
                </td>

                <td className="py-3 px-4 text-right font-mono text-[#B3B3B3]">
                  {formatCurrency(h.buyPrice)}
                </td>

                <td className="py-3 px-4 text-right font-mono font-semibold text-white">
                  {formatCurrency(h.currentPrice)}
                </td>

                <td className="py-3 px-4 text-right font-mono font-bold text-white">
                  {formatCurrency(h.totalValue)}
                </td>

                <td
                  className={`py-3 px-4 text-right font-mono font-semibold ${
                    isPos ? 'text-[#22C55E]' : 'text-[#EF4444]'
                  }`}
                >
                  {isPos ? '+' : ''}{formatCurrency(h.profitLoss)}
                </td>

                <td className="py-3 px-4 text-right">
                  <Badge value={h.profitLossPercentage} />
                </td>

                <td className="py-3 px-4 text-center">
                  <div className="flex items-center justify-center gap-1">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(h)}
                        aria-label={`Edit ${h.symbol}`}
                        className="p-1.5 text-[#808080] hover:text-white hover:bg-[#2A2A2A] rounded-md transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(h)}
                        aria-label={`Delete ${h.symbol}`}
                        className="p-1.5 text-[#808080] hover:text-[#EF4444] hover:bg-[#2A2A2A] rounded-md transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
