import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { SummaryCard } from '../components/ui/SummaryCard';
import { CompanyCard } from '../components/ui/CompanyCard';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { getPortfolio } from '../services/portfolioService';
import { getMarketMovers } from '../services/companyService';
import { DollarSign, TrendingUp, TrendingDown, ShieldCheck } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { apiClient } from '../services/api';
import type { MarketIndexItem } from '../types/company';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Single query for Portfolio summary
  const {
    data: portfolioData,
    isLoading: isPortfolioLoading,
    isError: isPortfolioError,
    refetch: refetchPortfolio,
  } = useQuery({
    queryKey: ['portfolio'],
    queryFn: getPortfolio,
  });

  // Single query for Market Movers (Gainers & Losers)
  const {
    data: moversData,
    isLoading: isMoversLoading,
    isError: isMoversError,
    refetch: refetchMovers,
  } = useQuery({
    queryKey: ['marketMovers'],
    queryFn: getMarketMovers,
  });

  const summary = portfolioData?.summary;
  const topGainers = moversData?.topGainers || [];
  const topLosers = moversData?.topLosers || [];

  // Market Indices query
  const { data: indices = [] } = useQuery<MarketIndexItem[]>({
    queryKey: ['marketIndices'],
    queryFn: async () => {
      const res = await apiClient.get<MarketIndexItem[]>('/market/indices');
      return res.data;
    },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h1>
          <p className="text-sm text-[#808080] mt-1">{currentDate}</p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#171717] border border-[#2A2A2A] text-xs font-semibold text-[#B3B3B3] self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
          <span>Active Portfolio Status</span>
        </div>
      </div>

      {/* Major Market Indices Ticker Bar */}
      {indices.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {indices.map((idx) => {
            const isPos = idx.percentage >= 0;
            return (
              <div key={idx.symbol} className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 space-y-1">
                <span className="text-[10px] font-bold text-[#808080] uppercase tracking-wider block">{idx.name}</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-white font-mono">{idx.price.toLocaleString()}</span>
                  <span className={`text-xs font-bold font-mono ${isPos ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                    {isPos ? '+' : ''}{idx.percentage.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Summary Cards (Single Row - 3 Cards) */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-[#808080] uppercase tracking-wider">
          Portfolio Overview
        </h3>
        {isPortfolioLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <LoadingSkeleton className="h-28" />
            <LoadingSkeleton className="h-28" />
            <LoadingSkeleton className="h-28" />
          </div>
        ) : isPortfolioError || !summary ? (
          <ErrorState message="Could not load portfolio summary." onRetry={refetchPortfolio} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SummaryCard
              title="Portfolio Value"
              value={formatCurrency(summary.totalValue)}
              change={summary.dayChangePercentage}
              subtext={`${summary.dayChange >= 0 ? '+' : ''}${formatCurrency(summary.dayChange)} Today`}
              icon={<DollarSign className="w-4 h-4 text-white" />}
            />
            <SummaryCard
              title="Total Profit/Loss"
              value={`+${formatCurrency(summary.totalProfitLoss)}`}
              change={summary.totalProfitLossPercentage}
              subtext="Overall Unrealized Return"
              icon={<TrendingUp className="w-4 h-4 text-[#22C55E]" />}
            />
            <SummaryCard
              title="Today's Profit/Loss"
              value={`${summary.dayChange >= 0 ? '+' : ''}${formatCurrency(summary.dayChange)}`}
              change={summary.dayChangePercentage}
              subtext="Session Performance"
              icon={<TrendingUp className="w-4 h-4 text-[#22C55E]" />}
            />
          </div>
        )}
      </div>

      {/* Today's Top Gainers (Top 5) */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#22C55E]" />
          <h3 className="text-base font-bold text-white">Today's Top Gainers</h3>
        </div>

        {isMoversLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-24" />
          </div>
        ) : isMoversError ? (
          <ErrorState message="Could not load top gainers." onRetry={refetchMovers} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {topGainers.map((company) => (
              <CompanyCard
                key={company.symbol}
                company={company}
                onClick={() => navigate(`/company/${company.symbol}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Today's Top Losers (Top 5) */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-[#EF4444]" />
          <h3 className="text-base font-bold text-white">Today's Top Losers</h3>
        </div>

        {isMoversLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-24" />
            <LoadingSkeleton className="h-24" />
          </div>
        ) : isMoversError ? (
          <ErrorState message="Could not load top losers." onRetry={refetchMovers} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {topLosers.map((company) => (
              <CompanyCard
                key={company.symbol}
                company={company}
                onClick={() => navigate(`/company/${company.symbol}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
