import React from 'react';
import { Card } from './Card';

interface MetricCardProps {
  label: string;
  value: string | number;
  subValue?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ label, value, subValue }) => {
  return (
    <Card className="py-4 px-4 bg-[#171717] border border-[#2A2A2A]">
      <span className="text-xs text-[#808080] font-medium block mb-1">{label}</span>
      <div className="text-lg font-bold text-white tracking-tight">{value}</div>
      {subValue && <span className="text-xs text-[#B3B3B3] block mt-0.5">{subValue}</span>}
    </Card>
  );
};
