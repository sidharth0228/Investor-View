import React from 'react';
import { Card } from './Card';
import { Badge } from './Badge';

interface SummaryCardProps {
  title: string;
  value: string;
  change?: number;
  subtext?: string;
  icon?: React.ReactNode;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  change,
  subtext,
  icon,
}) => {
  return (
    <Card className="flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wider font-semibold text-[#808080]">
          {title}
        </span>
        {icon && <div className="text-[#B3B3B3] p-1.5 bg-[#2A2A2A]/50 rounded-lg">{icon}</div>}
      </div>
      <div>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-2xl font-bold text-white tracking-tight">{value}</span>
          {change !== undefined && <Badge value={change} />}
        </div>
        {subtext && <p className="text-xs text-[#808080] mt-1">{subtext}</p>}
      </div>
    </Card>
  );
};
