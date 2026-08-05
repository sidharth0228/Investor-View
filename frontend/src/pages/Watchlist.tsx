import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { apiClient } from '../services/api';
import type { CompanyListItem } from '../types/company';
import { Star, Trash2, ArrowUpDown, Search } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

type SortOption = 'price' | 'change' | 'symbol' | 'marketCap';

export const Watchlist: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { formatCurrency } = useCurrency();
  const [sortBy, setSortBy] = useState<SortOption>('symbol');

  const { data: watchlist = [], isLoading, isError, refetch } = useQuery<CompanyListItem[]>({
    queryKey: ['watchlist'],
    queryFn: async () => {
      const res = await apiClient.get<CompanyListItem[]>('/watchlist');
      return res.data;
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (symbol: string) => {
      await apiClient.delete(`/watchlist/${symbol}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
    },
  });

  const sortedWatchlist = [...watchlist].sort((a, b) => {
    if (sortBy === 'price') return b.currentPrice - a.currentPrice;
    if (sortBy === 'change') return b.dailyPercentage - a.dailyPercentage;
    if (sortBy === 'symbol') return a.symbol.localeCompare(b.symbol);
    return a.symbol.localeCompare(b.symbol);
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A2A] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-[#22C55E] fill-[#22C55E]" />
            <h1 className="text-2xl font-bold text-white tracking-tight">Watchlist</h1>
          </div>
          <p className="text-sm text-[#808080] mt-1">
            Tracked company stock quotes, price targets, and key market metrics.
          </p>
        </div>

        {/* Sort Controls */}
        {watchlist.length > 0 && (
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-[#808080]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-1.5 rounded-lg bg-[#171717] border border-[#2A2A2A] text-xs font-semibold text-white cursor-pointer focus:outline-none focus:border-[#3E3E3E]"
            >
              <option value="symbol">Sort by Ticker (A-Z)</option>
              <option value="price">Sort by Current Price</option>
              <option value="change">Sort by Daily Change %</option>
            </select>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <LoadingSkeleton className="h-32" />
          <LoadingSkeleton className="h-32" />
          <LoadingSkeleton className="h-32" />
        </div>
      ) : isError ? (
        <ErrorState message="Could not load watchlist." onRetry={refetch} />
      ) : sortedWatchlist.length === 0 ? (
        <Card className="p-10 text-center space-y-5 bg-[#171717] border border-[#2A2A2A] my-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0A0A0A] border border-[#2A2A2A] text-[#22C55E] mx-auto shadow-inner">
            <Star className="w-8 h-8 fill-[#22C55E]" />
          </div>

          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-xl font-bold text-white tracking-tight">Your watchlist is empty.</h3>
            <p className="text-xs text-[#808080] leading-relaxed">
              Explore companies across global markets and click the star icon on any asset page to bookmark it to your watchlist.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black font-bold text-sm rounded-lg hover:bg-white/90 transition-all cursor-pointer shadow-md"
            >
              <Search className="w-4 h-4" />
              <span>Browse Markets</span>
            </button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedWatchlist.map((item) => (
            <Card
              key={item.symbol}
              onClick={() => navigate(`/company/${item.symbol}`)}
              className="cursor-pointer hover:border-[#3E3E3E] transition-all flex flex-col justify-between p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {item.logo ? (
                    <img
                      src={item.logo}
                      alt={`${item.name} logo`}
                      className="w-9 h-9 rounded-lg object-cover border border-[#2A2A2A]"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-[#2A2A2A] flex items-center justify-center font-bold text-xs text-white">
                      {item.symbol.slice(0, 2)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-white text-sm tracking-tight">{item.symbol}</h3>
                    <p className="text-[11px] text-[#808080] truncate max-w-[130px]">{item.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge value={item.dailyPercentage} />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeMutation.mutate(item.symbol);
                    }}
                    aria-label={`Remove ${item.symbol} from watchlist`}
                    className="p-1 text-[#808080] hover:text-[#EF4444] transition-colors rounded hover:bg-[#2A2A2A]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[#2A2A2A] flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[#808080] block text-[10px] font-sans">Price</span>
                  <span className="text-white font-bold">{formatCurrency(item.currentPrice)}</span>
                </div>

                <div className="text-right">
                  <span className="text-[#808080] block text-[10px] font-sans">52W Range</span>
                  <span className="text-[#B3B3B3]">
                    ${item.low52W?.toFixed(0) || 150} - ${item.high52W?.toFixed(0) || 240}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
