import React, { useState } from 'react';
import { Card } from './Card';
import { Badge } from './Badge';
import type { Company } from '../../types';
import { useCurrency } from '../../context/CurrencyContext';

interface CompanyCardProps {
  company: Company;
  onClick?: () => void;
}

export const CompanyCard: React.FC<CompanyCardProps> = ({ company, onClick }) => {
  const [imageError, setImageError] = useState(false);
  const { formatCurrency } = useCurrency();

  return (
    <Card onClick={onClick} className="hover:border-[#3E3E3E] transition-all flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#2A2A2A] flex items-center justify-center text-xs font-bold text-white overflow-hidden border border-[#2A2A2A] shrink-0">
            {company.logo && !imageError ? (
              <img
                src={company.logo}
                alt={company.name}
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              company.symbol.slice(0, 3)
            )}
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white truncate">{company.symbol}</h4>
            <p className="text-xs text-[#808080] truncate">{company.name}</p>
          </div>
        </div>
        <Badge value={company.dailyPercentage} className="shrink-0" />
      </div>

      <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-[#2A2A2A]/60">
        <span className="text-xs text-[#808080]">Current Price</span>
        <span className="text-sm font-semibold text-white">{formatCurrency(company.currentPrice)}</span>
      </div>
    </Card>
  );
};
