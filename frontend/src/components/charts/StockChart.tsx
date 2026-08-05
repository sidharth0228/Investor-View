import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { ChartPoint } from '../../types/company';

interface StockChartProps {
  data: ChartPoint[];
  isPositive?: boolean;
  height?: number;
}

export const StockChart: React.FC<StockChartProps> = React.memo(
  ({ data, isPositive = true, height = 320 }) => {
    const [showSMA20, setShowSMA20] = useState(false);
    const [showSMA50, setShowSMA50] = useState(false);
    const [showEMA20, setShowEMA20] = useState(false);
    const [showBollinger, setShowBollinger] = useState(false);
    const [showVolume, setShowVolume] = useState(false);

    const strokeColor = isPositive ? '#22C55E' : '#EF4444';
    const gradientId = `colorPrice_${isPositive ? 'pos' : 'neg'}`;

    // Process technical indicators
    const processedData = useMemo(() => {
      if (!data || data.length === 0) return [];

      const prices = data.map((d) => d.price);

      // SMA helper
      const getSMA = (period: number, idx: number) => {
        if (idx < period - 1) return null;
        const slice = prices.slice(idx - period + 1, idx + 1);
        const sum = slice.reduce((acc, curr) => acc + curr, 0);
        return roundVal(sum / period);
      };

      // EMA helper
      const kFactor = (period: number) => 2 / (period + 1);
      const emaVals: (number | null)[] = new Array(prices.length).fill(null);
      let prevEma: number | null = null;
      prices.forEach((p, idx) => {
        if (idx === 0) {
          prevEma = p;
          emaVals[0] = p;
        } else if (prevEma !== null) {
          const k = kFactor(20);
          const currEma = p * k + prevEma * (1 - k);
          prevEma = currEma;
          emaVals[idx] = roundVal(currEma);
        }
      });

      // Bollinger Bands helper
      const getBollinger = (idx: number, period = 20) => {
        if (idx < period - 1) return { upper: null, lower: null, middle: null };
        const slice = prices.slice(idx - period + 1, idx + 1);
        const mean = slice.reduce((acc, curr) => acc + curr, 0) / period;
        const variance = slice.reduce((acc, curr) => acc + Math.pow(curr - mean, 2), 0) / period;
        const stdDev = Math.sqrt(variance);
        return {
          middle: roundVal(mean),
          upper: roundVal(mean + stdDev * 2),
          lower: roundVal(mean - stdDev * 2),
        };
      };

      return data.map((point, idx) => {
        const sma20 = getSMA(20, idx);
        const sma50 = getSMA(50, idx);
        const ema20 = emaVals[idx];
        const { upper, lower, middle } = getBollinger(idx, 20);
        const pseudoVol = Math.round(point.price * (1000 + (idx % 10) * 150));

        return {
          ...point,
          sma20,
          sma50,
          ema20,
          bollingerUpper: upper,
          bollingerLower: lower,
          bollingerMiddle: middle,
          volume: pseudoVol,
        };
      });
    }, [data]);

    if (!data || data.length === 0) {
      return (
        <div
          style={{ height }}
          className="w-full flex items-center justify-center bg-[#0A0A0A] rounded-lg border border-[#2A2A2A] text-xs text-[#808080]"
        >
          No historical price data available
        </div>
      );
    }

    const minPrice = Math.min(...data.map((d) => d.price));
    const maxPrice = Math.max(...data.map((d) => d.price));
    const domainPadding = (maxPrice - minPrice) * 0.1 || 5;

    return (
      <div className="space-y-2">
        {/* Technical Indicators & Controls Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#2A2A2A]">
          <span className="text-[11px] font-semibold text-[#808080] mr-1">Overlays:</span>
          
          <button
            onClick={() => setShowSMA20(!showSMA20)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
              showSMA20 ? 'bg-[#3B82F6] text-white' : 'bg-[#171717] border border-[#2A2A2A] text-[#808080] hover:text-white'
            }`}
          >
            SMA 20
          </button>

          <button
            onClick={() => setShowSMA50(!showSMA50)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
              showSMA50 ? 'bg-[#EAB308] text-black' : 'bg-[#171717] border border-[#2A2A2A] text-[#808080] hover:text-white'
            }`}
          >
            SMA 50
          </button>

          <button
            onClick={() => setShowEMA20(!showEMA20)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
              showEMA20 ? 'bg-[#EC4899] text-white' : 'bg-[#171717] border border-[#2A2A2A] text-[#808080] hover:text-white'
            }`}
          >
            EMA 20
          </button>

          <button
            onClick={() => setShowBollinger(!showBollinger)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
              showBollinger ? 'bg-[#8B5CF6] text-white' : 'bg-[#171717] border border-[#2A2A2A] text-[#808080] hover:text-white'
            }`}
          >
            Bollinger Bands
          </button>

          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
              showVolume ? 'bg-[#06B6D4] text-white' : 'bg-[#171717] border border-[#2A2A2A] text-[#808080] hover:text-white'
            }`}
          >
            Volume
          </button>
        </div>

        {/* Chart Viewport */}
        <div style={{ width: '100%', height }} className="relative">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={processedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                yAxisId="price"
                stroke="#808080"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[Math.floor(minPrice - domainPadding), Math.ceil(maxPrice + domainPadding)]}
                tickFormatter={(val) => `$${val}`}
              />

              {showVolume && (
                <YAxis
                  yAxisId="volume"
                  orientation="right"
                  stroke="#808080"
                  fontSize={9}
                  tickLine={false}
                  axisLine={false}
                  hide={true}
                />
              )}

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
                formatter={(value: any, name: any) => {
                  if (name === 'price') return [`$${Number(value).toFixed(2)}`, 'Price'];
                  if (name === 'sma20') return [`$${Number(value).toFixed(2)}`, 'SMA 20'];
                  if (name === 'sma50') return [`$${Number(value).toFixed(2)}`, 'SMA 50'];
                  if (name === 'ema20') return [`$${Number(value).toFixed(2)}`, 'EMA 20'];
                  if (name === 'bollingerUpper') return [`$${Number(value).toFixed(2)}`, 'Upper Band'];
                  if (name === 'bollingerLower') return [`$${Number(value).toFixed(2)}`, 'Lower Band'];
                  return [value, name];
                }}
                cursor={{ stroke: '#808080', strokeWidth: 1, strokeDasharray: '3 3' }}
              />

              {showVolume && (
                <Bar yAxisId="volume" dataKey="volume" fill="#06B6D4" opacity={0.3} barSize={6} />
              )}

              <Area
                yAxisId="price"
                type="monotone"
                dataKey="price"
                stroke={strokeColor}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                isAnimationActive={true}
                animationDuration={600}
              />

              {showSMA20 && (
                <Line yAxisId="price" type="monotone" dataKey="sma20" stroke="#3B82F6" strokeWidth={1.5} dot={false} />
              )}

              {showSMA50 && (
                <Line yAxisId="price" type="monotone" dataKey="sma50" stroke="#EAB308" strokeWidth={1.5} dot={false} />
              )}

              {showEMA20 && (
                <Line yAxisId="price" type="monotone" dataKey="ema20" stroke="#EC4899" strokeWidth={1.5} dot={false} />
              )}

              {showBollinger && (
                <>
                  <Line yAxisId="price" type="monotone" dataKey="bollingerUpper" stroke="#8B5CF6" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                  <Line yAxisId="price" type="monotone" dataKey="bollingerLower" stroke="#8B5CF6" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }
);

function roundVal(num: number): number {
  return Math.round(num * 100) / 100;
}

StockChart.displayName = 'StockChart';
