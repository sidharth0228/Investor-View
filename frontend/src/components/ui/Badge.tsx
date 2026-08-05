import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface BadgeProps {
  value: number;
  isPercentage?: boolean;
  prefix?: string;
  showIcon?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  value,
  isPercentage = true,
  prefix = '',
  showIcon = true,
  className = '',
}) => {
  const isPositive = value >= 0;

  return (
    <span
      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-xs font-semibold ${
        isPositive ? 'text-[#22C55E] bg-[#22C55E]/10' : 'text-[#EF4444] bg-[#EF4444]/10'
      } ${className}`}
    >
      {showIcon && (
        isPositive ? (
          <ArrowUpRight className="w-3 h-3 text-[#22C55E]" />
        ) : (
          <ArrowDownRight className="w-3 h-3 text-[#EF4444]" />
        )
      )}
      {prefix}
      {isPositive ? '+' : ''}
      {value.toFixed(2)}
      {isPercentage ? '%' : ''}
    </span>
  );
};
