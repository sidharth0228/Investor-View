import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import type { Competitor } from '../../types/company';
import { useCurrency } from '../../context/CurrencyContext';

interface CompetitorCardProps {
  competitors: Competitor[];
}

export const CompetitorCard: React.FC<CompetitorCardProps> = React.memo(({ competitors }) => {
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-white">Peer & Competitor Comparison</h3>
        <p className="text-xs text-[#808080]">Market peers operating within the same industry sector</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
        {competitors.map((comp) => (
          <Card
            key={comp.symbol}
            onClick={() => navigate(`/company/${comp.symbol}`)}
            className="cursor-pointer hover:border-[#3E3E3E] transition-all flex flex-col justify-between p-4"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {comp.logo ? (
                  <img
                    src={comp.logo}
                    alt={`${comp.name} logo`}
                    className="w-8 h-8 rounded-full object-cover border border-[#2A2A2A]"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#2A2A2A] flex items-center justify-center font-bold text-xs text-white">
                    {comp.symbol.slice(0, 2)}
                  </div>
                )}
                <div className="truncate">
                  <h4 className="font-bold text-white text-sm tracking-tight">{comp.symbol}</h4>
                  <p className="text-[11px] text-[#808080] truncate">{comp.name}</p>
                </div>
              </div>
              <Badge value={comp.dailyPercentage} />
            </div>

            <div className="pt-3 border-t border-[#2A2A2A] flex items-center justify-between text-xs">
              <div>
                <span className="text-[#808080] block text-[10px]">Price</span>
                <span className="font-mono text-white font-bold">{formatCurrency(comp.currentPrice)}</span>
              </div>
              <div className="text-right">
                <span className="text-[#808080] block text-[10px]">Market Cap</span>
                <span className="font-mono text-[#B3B3B3]">{comp.marketCap}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
});

CompetitorCard.displayName = 'CompetitorCard';
