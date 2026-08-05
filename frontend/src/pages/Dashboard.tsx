import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { SummaryCard } from '../components/ui/SummaryCard';
import { CompanyCard } from '../components/ui/CompanyCard';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { getPortfolio } from '../services/portfolioService';
import { getMarketMovers } from '../services/companyService';
import { DollarSign, TrendingUp, TrendingDown, ShieldCheck, Globe, ArrowRight, Lock } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../services/api';
import type { MarketIndexItem } from '../types/company';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();
  const { user, isAuthenticated } = useAuth();

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Fetch portfolio summary ONLY if authenticated
  const {
    data: portfolioData,
    isLoading: isPortfolioLoading,
    isError: isPortfolioError,
    refetch: refetchPortfolio,
  } = useQuery({
    queryKey: ['portfolio'],
    queryFn: getPortfolio,
    enabled: isAuthenticated,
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

  // Market Indices query (Public API)
  const { data: indices = [] } = useQuery<MarketIndexItem[]>({
    queryKey: ['marketIndices'],
    queryFn: async () => {
      const res = await apiClient.get<MarketIndexItem[]>('/market/indices');
      return res.data;
    },
  });

  const summary = portfolioData?.summary;
  const topGainers = moversData?.topGainers || [];
  const topLosers = moversData?.topLosers || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {isAuthenticated ? `Welcome Back, ${user?.full_name || 'Investor'}` : 'Market Overview'}
          </h1>
          <p className="text-sm text-[#808080] mt-1">
            {isAuthenticated
              ? currentDate
              : 'Real-time global market indices, top gainers, top losers, and market analytics.'}
          </p>
        </div>

        {isAuthenticated ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#171717] border border-[#2A2A2A] text-xs font-semibold text-[#B3B3B3] self-start sm:self-auto">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
            <span>Active Portfolio Status</span>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black font-bold text-xs hover:bg-white/90 transition-all self-start sm:self-auto cursor-pointer shadow-sm"
          >
            <span>Continue to Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Major Market Indices Ticker Bar (Public) */}
      {indices.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#808080] uppercase tracking-wider">
              <Globe className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>Global Indices</span>
            </div>
            <span className="text-[11px] text-[#666666]">Live Market Feed</span>
          </div>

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
        </div>
      )}

      {/* Authenticated Portfolio Overview Section */}
      {isAuthenticated && (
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
                value={`${summary.totalProfitLoss >= 0 ? '+' : ''}${formatCurrency(summary.totalProfitLoss)}`}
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
      )}

      {/* Unauthenticated Callout Banner */}
      {!isAuthenticated && (
        <div className="p-6 bg-[#171717] border border-[#2A2A2A] rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#0A0A0A] border border-[#2A2A2A] flex items-center justify-center text-[#22C55E]">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Track Your Personal Investment Portfolio</h3>
              <p className="text-xs text-[#808080]">
                Sign in with Email OTP or Google to unlock real-time portfolio tracking, isolated watchlists, and position analytics.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="px-5 py-2.5 bg-white text-black font-bold text-xs hover:bg-white/90 rounded-lg transition-all shrink-0 cursor-pointer shadow-sm"
          >
            Continue
          </button>
        </div>
      )}

      {/* Today's Top Gainers (Public) */}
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

      {/* Today's Top Losers (Public) */}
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
