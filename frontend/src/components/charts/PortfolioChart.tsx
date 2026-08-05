import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { PortfolioHistoryPoint } from '../../types/portfolio';

interface PortfolioChartProps {
  data: PortfolioHistoryPoint[];
  height?: number;
}

export const PortfolioChart: React.FC<PortfolioChartProps> = React.memo(
  ({ data, height = 300 }) => {
    const strokeColor = '#22C55E';
    const gradientId = 'colorPortfolioVal';

    if (!data || data.length === 0) {
      return (
        <div
          style={{ height }}
          className="w-full flex items-center justify-center bg-[#0A0A0A] rounded-lg border border-[#2A2A2A] text-xs text-[#808080]"
        >
          No portfolio historical data available
        </div>
      );
    }

    const minVal = Math.min(...data.map((d) => d.value));
    const maxVal = Math.max(...data.map((d) => d.value));
    const domainPadding = (maxVal - minVal) * 0.1 || 5000;

    return (
      <div style={{ width: '100%', height }} className="relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.25} />
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" vertical={false} />

            <XAxis
              dataKey="time"
              stroke="#808080"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#2A2A2A' }}
              dy={5}
            />

            <YAxis
              stroke="#808080"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[Math.floor(minVal - domainPadding), Math.ceil(maxVal + domainPadding)]}
              tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#171717',
                borderColor: '#2A2A2A',
                borderRadius: '8px',
                color: '#FFFFFF',
                fontSize: '12px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
              }}
              labelStyle={{ color: '#808080', fontWeight: 'bold', marginBottom: '2px' }}
              itemStyle={{ color: strokeColor, fontWeight: 'bold' }}
              formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Portfolio Value']}
              cursor={{ stroke: '#808080', strokeWidth: 1, strokeDasharray: '3 3' }}
            />

            <Area
              type="monotone"
              dataKey="value"
              stroke={strokeColor}
              strokeWidth={2}
              fillOpacity={1}
              fill={`url(#${gradientId})`}
              isAnimationActive={true}
              animationDuration={800}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }
);

PortfolioChart.displayName = 'PortfolioChart';
