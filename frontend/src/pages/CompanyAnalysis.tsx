import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MetricCard } from '../components/ui/MetricCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { StockChart } from '../components/charts/StockChart';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import {
  getCompanyBySymbol,
  getCompanyChart,
  getCompanyFinancials,
  getCompanyValuation,
  getCompanyPerformance,
  getCompanyDividends,
  getCompanyEarnings,
  getCompanyCompetitors,
} from '../services/companyService';
import { createHolding } from '../services/portfolioService';
import type { TimeFrame } from '../types/company';
import type { HoldingCreatePayload } from '../types/portfolio';
import { HoldingModal } from '../components/portfolio/HoldingModal';
import { CompanyTabs, type TabType } from '../components/company/CompanyTabs';
import { FinancialTable } from '../components/company/FinancialTable';
import { ValuationGrid } from '../components/company/ValuationGrid';
import { PerformanceGrid } from '../components/company/PerformanceGrid';
import { DividendCard } from '../components/company/DividendCard';
import { EarningsTable } from '../components/company/EarningsTable';
import { CompetitorCard } from '../components/company/CompetitorCard';
import { NewsList } from '../components/company/NewsList';
import { AnalystView } from '../components/company/AnalystView';
import { InsidersTable } from '../components/company/InsidersTable';
import { HoldersTable } from '../components/company/HoldersTable';
import { Globe, MapPin, Building, Calendar, Users, ExternalLink, Plus, Star } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { apiClient } from '../services/api';
import type {
  CompanyListItem,
  NewsArticle,
  AnalystRatings,
  InsiderTransaction,
  InstitutionalHolder,
} from '../types/company';

const TIMEFRAMES: TimeFrame[] = ['1D', '1W', '1M', '3M', '6M', '1Y', '5Y', 'MAX'];

export const CompanyAnalysis: React.FC = () => {
  const { ticker = 'AAPL' } = useParams<{ ticker?: string }>();
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeFrame>('1M');
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const queryClient = useQueryClient();
  const { formatCurrency } = useCurrency();

  // Watchlist query
  const { data: watchlist = [] } = useQuery<CompanyListItem[]>({
    queryKey: ['watchlist'],
    queryFn: async () => {
      const res = await apiClient.get<CompanyListItem[]>('/watchlist');
      return res.data;
    },
  });

  const isWatchlisted = watchlist.some((item) => item.symbol.toUpperCase() === ticker.toUpperCase());

  const toggleWatchlistMutation = useMutation({
    mutationFn: async () => {
      if (isWatchlisted) {
        await apiClient.delete(`/watchlist/${ticker}`);
      } else {
        await apiClient.post('/watchlist', { symbol: ticker });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
    },
  });

  // Main company query
  const {
    data: company,
    isLoading: isCompanyLoading,
    isError: isCompanyError,
    refetch: refetchCompany,
  } = useQuery({
    queryKey: ['company', ticker],
    queryFn: () => getCompanyBySymbol(ticker),
    staleTime: 2 * 60 * 1000, // 2 minutes stale time for live price sync
  });

  // Dynamic Historical Chart query for selected Timeframe range
  const chartQuery = useQuery({
    queryKey: ['companyChart', ticker, selectedTimeframe],
    queryFn: () => getCompanyChart(ticker, selectedTimeframe),
    staleTime: 5 * 60 * 1000,
  });

  // Tab Queries (Lazy-loaded when opened)
  const financialsQuery = useQuery({
    queryKey: ['financials', ticker],
    queryFn: () => getCompanyFinancials(ticker),
    enabled: activeTab === 'financials',
    staleTime: 10 * 60 * 1000,
  });

  const valuationQuery = useQuery({
    queryKey: ['valuation', ticker],
    queryFn: () => getCompanyValuation(ticker),
    enabled: activeTab === 'valuation',
    staleTime: 10 * 60 * 1000,
  });

  const performanceQuery = useQuery({
    queryKey: ['performance', ticker],
    queryFn: () => getCompanyPerformance(ticker),
    enabled: activeTab === 'performance',
    staleTime: 10 * 60 * 1000,
  });

  const dividendsQuery = useQuery({
    queryKey: ['dividends', ticker],
    queryFn: () => getCompanyDividends(ticker),
    enabled: activeTab === 'dividends',
    staleTime: 10 * 60 * 1000,
  });

  const earningsQuery = useQuery({
    queryKey: ['earnings', ticker],
    queryFn: () => getCompanyEarnings(ticker),
    enabled: activeTab === 'earnings',
    staleTime: 10 * 60 * 1000,
  });

  const competitorsQuery = useQuery({
    queryKey: ['competitors', ticker],
    queryFn: () => getCompanyCompetitors(ticker),
    enabled: activeTab === 'competitors',
    staleTime: 10 * 60 * 1000,
  });

  const newsQuery = useQuery({
    queryKey: ['news', ticker],
    queryFn: async () => {
      const res = await apiClient.get<NewsArticle[]>(`/company/${ticker}/news`);
      return res.data;
    },
    enabled: activeTab === 'news',
    staleTime: 10 * 60 * 1000,
  });

  const analystQuery = useQuery({
    queryKey: ['analyst', ticker],
    queryFn: async () => {
      const res = await apiClient.get<AnalystRatings>(`/company/${ticker}/analyst`);
      return res.data;
    },
    enabled: activeTab === 'analyst',
    staleTime: 10 * 60 * 1000,
  });

  const insidersQuery = useQuery({
    queryKey: ['insiders', ticker],
    queryFn: async () => {
      const res = await apiClient.get<InsiderTransaction[]>(`/company/${ticker}/insiders`);
      return res.data;
    },
    enabled: activeTab === 'insiders',
    staleTime: 10 * 60 * 1000,
  });

  const holdersQuery = useQuery({
    queryKey: ['holders', ticker],
    queryFn: async () => {
      const res = await apiClient.get<InstitutionalHolder[]>(`/company/${ticker}/holders`);
      return res.data;
    },
    enabled: activeTab === 'holders',
    staleTime: 10 * 60 * 1000,
  });

  // Add to Portfolio mutation
  const createHoldingMutation = useMutation({
    mutationFn: (payload: HoldingCreatePayload) => createHolding(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      setIsAddModalOpen(false);
    },
  });

  if (isCompanyLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-24 w-full" />
        <LoadingSkeleton className="h-72 w-full" />
        <LoadingSkeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isCompanyError || !company) {
    return (
      <ErrorState
        message={`Could not load company information for '${ticker}'.`}
        onRetry={refetchCompany}
      />
    );
  }

  const isPositive = company.dailyPercentage >= 0;
  const chartPoints = chartQuery.data && chartQuery.data.length > 0
    ? chartQuery.data
    : company.chartData;

  const handleSaveHolding = (payload: HoldingCreatePayload) => {
    createHoldingMutation.mutate(payload);
  };

  return (
    <div className="space-y-6">
      {/* 1. COMPANY HEADER WITH ADD TO PORTFOLIO BUTTON */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div className="flex items-center gap-4">
          {company.logo ? (
            <img
              src={company.logo}
              alt={`${company.name} logo`}
              className="w-12 h-12 rounded-xl object-cover border border-[#2A2A2A]"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-[#171717] border border-[#2A2A2A] flex items-center justify-center font-bold text-lg text-white">
              {company.symbol.slice(0, 2)}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">{company.name}</h1>
              <span className="text-xs px-2 py-0.5 rounded bg-[#171717] border border-[#2A2A2A] text-[#808080] font-mono">
                {company.exchange}:{company.symbol}
              </span>
            </div>
            <p className="text-xs text-[#808080] mt-0.5">
              {company.sector} • {company.industry}
            </p>
          </div>
        </div>

        <div className="flex flex-col md:items-end gap-2">
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-white tracking-tight">
              {formatCurrency(company.currentPrice)}
            </span>
            <Badge value={company.dailyPercentage} />

            {/* Watchlist Bookmark Star Toggle */}
            <button
              onClick={() => toggleWatchlistMutation.mutate()}
              aria-label="Toggle Watchlist"
              className={`p-2 rounded-lg border transition-all ${
                isWatchlisted
                  ? 'bg-[#22C55E]/10 border-[#22C55E]/40 text-[#22C55E]'
                  : 'bg-[#171717] border-[#2A2A2A] text-[#808080] hover:text-white'
              }`}
              title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              <Star className={`w-4 h-4 ${isWatchlisted ? 'fill-[#22C55E]' : ''}`} />
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-black hover:bg-white/90 rounded-lg text-xs font-bold transition-all shadow-sm ml-2"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Portfolio</span>
            </button>
          </div>
          <p className="text-xs text-[#808080]">
            {isPositive ? '+' : ''}{formatCurrency(company.dailyChange)} Today • {company.marketStatus}
          </p>
        </div>
      </div>

      {/* 2. TIME-SERIES STOCK CHART */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2A2A2A] pb-3">
          <h3 className="text-sm font-bold text-white">Stock Performance Chart</h3>

          <div className="flex items-center gap-1 bg-[#0A0A0A] p-1 rounded-lg border border-[#2A2A2A]">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                onClick={() => setSelectedTimeframe(tf)}
                className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                  selectedTimeframe === tf
                    ? 'bg-[#2A2A2A] text-white'
                    : 'text-[#808080] hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {chartQuery.isLoading ? (
          <LoadingSkeleton className="h-[320px] w-full" />
        ) : (
          <StockChart
            data={chartPoints}
            isPositive={isPositive}
            height={320}
          />
        )}
      </Card>

      {/* 3. SUB-NAVIGATION TABS */}
      <CompanyTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* 4. TAB PANELS CONTENT */}
      <div className="pt-2">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Financial Metrics Grid */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-white">Financial Metrics Overview</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
                <MetricCard label="Open" value={formatCurrency(company.openPrice)} />
                <MetricCard label="Previous Close" value={formatCurrency(company.previousClose)} />
                <MetricCard label="Day High" value={formatCurrency(company.dayHigh)} />
                <MetricCard label="Day Low" value={formatCurrency(company.dayLow)} />
                <MetricCard label="52 Week High" value={formatCurrency(company.high52W)} />
                <MetricCard label="52 Week Low" value={formatCurrency(company.low52W)} />
                <MetricCard label="Volume" value={company.volume} />
                <MetricCard label="Avg Volume" value={company.avgVolume} />
                <MetricCard label="Market Cap" value={company.marketCap} />
                <MetricCard label="P/E Ratio" value={company.peRatio ? company.peRatio.toFixed(2) : 'N/A'} />
                <MetricCard label="EPS" value={company.eps ? formatCurrency(company.eps) : 'N/A'} />
                <MetricCard label="Dividend Yield" value={company.dividendYield || 'N/A'} />
                <MetricCard label="Beta" value={company.beta ? company.beta.toFixed(2) : 'N/A'} />
                <MetricCard label="Shares Out" value={company.sharesOutstanding || 'N/A'} />
              </div>
            </div>

            {/* Company Overview Profile Card */}
            <Card className="space-y-4">
              <h3 className="text-base font-bold text-white border-b border-[#2A2A2A] pb-3">
                Company Profile
              </h3>
              <p className="text-sm text-[#B3B3B3] leading-relaxed">{company.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 pt-3 border-t border-[#2A2A2A]">
                <div className="flex items-center gap-2 text-xs">
                  <Building className="w-4 h-4 text-[#808080]" />
                  <div>
                    <span className="text-[#808080] block text-[10px]">CEO</span>
                    <span className="font-semibold text-white">{company.ceo}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <MapPin className="w-4 h-4 text-[#808080]" />
                  <div>
                    <span className="text-[#808080] block text-[10px]">Headquarters</span>
                    <span className="font-semibold text-white">{company.headquarters}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <Calendar className="w-4 h-4 text-[#808080]" />
                  <div>
                    <span className="text-[#808080] block text-[10px]">Founded</span>
                    <span className="font-semibold text-white">{company.founded}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <Users className="w-4 h-4 text-[#808080]" />
                  <div>
                    <span className="text-[#808080] block text-[10px]">Employees</span>
                    <span className="font-semibold text-white">{company.employees}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <Globe className="w-4 h-4 text-[#808080]" />
                  <div>
                    <span className="text-[#808080] block text-[10px]">Website</span>
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-white hover:underline flex items-center gap-1"
                    >
                      <span>Visit Site</span>
                      <ExternalLink className="w-3 h-3 text-[#808080]" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <Building className="w-4 h-4 text-[#808080]" />
                  <div>
                    <span className="text-[#808080] block text-[10px]">Exchange</span>
                    <span className="font-semibold text-white">{company.exchange}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* FINANCIALS TAB */}
        {activeTab === 'financials' && (
          financialsQuery.isLoading ? (
            <LoadingSkeleton className="h-96 w-full" />
          ) : financialsQuery.isError || !financialsQuery.data ? (
            <ErrorState message="Could not load financial statements." onRetry={financialsQuery.refetch} />
          ) : (
            <FinancialTable data={financialsQuery.data} />
          )
        )}

        {/* VALUATION TAB */}
        {activeTab === 'valuation' && (
          valuationQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : valuationQuery.isError || !valuationQuery.data ? (
            <ErrorState message="Could not load valuation metrics." onRetry={valuationQuery.refetch} />
          ) : (
            <ValuationGrid data={valuationQuery.data} />
          )
        )}

        {/* PERFORMANCE TAB */}
        {activeTab === 'performance' && (
          performanceQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : performanceQuery.isError || !performanceQuery.data ? (
            <ErrorState message="Could not load performance metrics." onRetry={performanceQuery.refetch} />
          ) : (
            <PerformanceGrid data={performanceQuery.data} />
          )
        )}

        {/* DIVIDENDS TAB */}
        {activeTab === 'dividends' && (
          dividendsQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : dividendsQuery.isError || !dividendsQuery.data ? (
            <ErrorState message="Could not load dividend metrics." onRetry={dividendsQuery.refetch} />
          ) : (
            <DividendCard data={dividendsQuery.data} />
          )
        )}

        {/* EARNINGS TAB */}
        {activeTab === 'earnings' && (
          earningsQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : earningsQuery.isError || !earningsQuery.data ? (
            <ErrorState message="Could not load quarterly earnings data." onRetry={earningsQuery.refetch} />
          ) : (
            <EarningsTable data={earningsQuery.data} />
          )
        )}

        {/* COMPETITORS TAB */}
        {activeTab === 'competitors' && (
          competitorsQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : competitorsQuery.isError || !competitorsQuery.data ? (
            <ErrorState message="Could not load competitor list." onRetry={competitorsQuery.refetch} />
          ) : (
            <CompetitorCard competitors={competitorsQuery.data} />
          )
        )}

        {/* NEWS TAB */}
        {activeTab === 'news' && (
          newsQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : newsQuery.isError || !newsQuery.data ? (
            <ErrorState message="Could not load latest news." onRetry={newsQuery.refetch} />
          ) : (
            <NewsList articles={newsQuery.data} />
          )
        )}

        {/* ANALYST TAB */}
        {activeTab === 'analyst' && (
          analystQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : analystQuery.isError || !analystQuery.data ? (
            <ErrorState message="Could not load analyst ratings." onRetry={analystQuery.refetch} />
          ) : (
            <AnalystView data={analystQuery.data} />
          )
        )}

        {/* INSIDERS TAB */}
        {activeTab === 'insiders' && (
          insidersQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : insidersQuery.isError || !insidersQuery.data ? (
            <ErrorState message="Could not load insider transactions." onRetry={insidersQuery.refetch} />
          ) : (
            <InsidersTable transactions={insidersQuery.data} />
          )
        )}

        {/* HOLDERS TAB */}
        {activeTab === 'holders' && (
          holdersQuery.isLoading ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : holdersQuery.isError || !holdersQuery.data ? (
            <ErrorState message="Could not load institutional holders." onRetry={holdersQuery.refetch} />
          ) : (
            <HoldersTable holders={holdersQuery.data} />
          )
        )}
      </div>

      {/* Holding Modal for Add to Portfolio */}
      <HoldingModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveHolding}
        initialData={{
          symbol: company.symbol,
          name: company.name,
          shares: 10,
          buyPrice: company.currentPrice,
          currentPrice: company.currentPrice,
          profitLoss: 0,
          profitLossPercentage: 0,
          totalValue: company.currentPrice * 10,
        }}
        isLoading={createHoldingMutation.isPending}
      />
    </div>
  );
};
