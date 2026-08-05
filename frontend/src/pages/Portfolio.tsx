import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SummaryCard } from '../components/ui/SummaryCard';
import { Card } from '../components/ui/Card';
import { HoldingsTable } from '../components/tables/HoldingsTable';
import { PortfolioChart } from '../components/charts/PortfolioChart';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import {
  getPortfolio,
  createHolding,
  updateHolding,
  deleteHolding,
} from '../services/portfolioService';
import type { PortfolioHolding, HoldingCreatePayload } from '../types/portfolio';
import { HoldingModal } from '../components/portfolio/HoldingModal';
import { DeleteConfirmModal } from '../components/portfolio/DeleteConfirmModal';
import { PieChart as PieIcon, DollarSign, Wallet, ArrowUpRight, Download, Plus, Briefcase } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { exportToCSV } from '../utils/exportUtils';

export const Portfolio: React.FC = () => {
  const queryClient = useQueryClient();
  const { formatCurrency } = useCurrency();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHolding, setEditingHolding] = useState<PortfolioHolding | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingHolding, setDeletingHolding] = useState<PortfolioHolding | null>(null);

  // Main portfolio query
  const {
    data: portfolioData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['portfolio'],
    queryFn: getPortfolio,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload: HoldingCreatePayload) => createHolding(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      setIsModalOpen(false);
      setEditingHolding(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: HoldingCreatePayload }) =>
      updateHolding(id, {
        symbol: payload.symbol,
        company_name: payload.company_name,
        shares: payload.shares,
        buy_price: payload.buy_price,
        purchase_date: payload.purchase_date,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      setIsModalOpen(false);
      setEditingHolding(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteHolding(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      setIsDeleteModalOpen(false);
      setDeletingHolding(null);
    },
  });

  const handleOpenEdit = (holding: PortfolioHolding) => {
    setEditingHolding(holding);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (holding: PortfolioHolding) => {
    setDeletingHolding(holding);
    setIsDeleteModalOpen(true);
  };

  const handleSaveHolding = (payload: HoldingCreatePayload, id?: number) => {
    if (id) {
      updateMutation.mutate({ id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleConfirmDelete = () => {
    if (deletingHolding && deletingHolding.id) {
      deleteMutation.mutate(deletingHolding.id);
    }
  };

  const summary = portfolioData?.summary || {
    totalValue: 0,
    totalProfitLoss: 0,
    totalProfitLossPercentage: 0,
    dayChange: 0,
    dayChangePercentage: 0,
    investedBalance: 0,
    cashBalance: 0,
  };

  const holdings = portfolioData?.holdings || [];
  const allocation = portfolioData?.allocation || [];
  const history = portfolioData?.history || [];

  const handleOpenAddHolding = () => {
    setEditingHolding(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Portfolio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2A2A] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Portfolio</h1>
          <p className="text-sm text-[#808080] mt-1">
            Real-time asset management, profit/loss tracking, and position breakdown.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={handleOpenAddHolding}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#22C55E] hover:bg-[#22C55E]/90 text-black font-bold rounded-lg text-xs transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stock</span>
          </button>

          <button
            onClick={() => {
              if (holdings.length === 0) return;
              const headers = ['Symbol', 'Company Name', 'Shares', 'Buy Price', 'Current Price', 'Total Value', 'Profit/Loss'];
              const rows = holdings.map((h) => [h.symbol, h.name, h.shares, h.buyPrice, h.currentPrice, h.totalValue, h.profitLoss]);
              exportToCSV('Investor_View_Portfolio', headers, rows);
            }}
            disabled={holdings.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#171717] border border-[#2A2A2A] hover:border-[#3E3E3E] text-white rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Portfolio Summary Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
        </div>
      ) : isError ? (
        <ErrorState message="Failed to load portfolio summary." onRetry={refetch} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard
            title="Total Portfolio Value"
            value={formatCurrency(summary.totalValue)}
            change={summary.dayChangePercentage}
            subtext="Session Change"
            icon={<DollarSign className="w-4 h-4 text-white" />}
          />
          <SummaryCard
            title="Total Unrealized Return"
            value={`${summary.totalProfitLoss >= 0 ? '+' : ''}${formatCurrency(summary.totalProfitLoss)}`}
            change={summary.totalProfitLossPercentage}
            subtext="Lifetime Return"
            icon={<ArrowUpRight className="w-4 h-4 text-[#22C55E]" />}
          />
          <SummaryCard
            title="Invested Capital"
            value={formatCurrency(summary.investedBalance)}
            subtext={`${holdings.length} Active Positions`}
            icon={<PieIcon className="w-4 h-4 text-white" />}
          />
          <SummaryCard
            title="Cash Balance"
            value={formatCurrency(summary.cashBalance)}
            subtext="Unallocated Funds"
            icon={<Wallet className="w-4 h-4 text-white" />}
          />
        </div>
      )}

      {/* Brand-New User Empty Portfolio State */}
      {!isLoading && !isError && holdings.length === 0 && (
        <Card className="p-10 text-center space-y-5 bg-[#171717] border border-[#2A2A2A] my-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0A0A0A] border border-[#2A2A2A] text-[#22C55E] mx-auto shadow-inner">
            <Briefcase className="w-8 h-8" />
          </div>

          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-xl font-bold text-white tracking-tight">Your portfolio is empty.</h3>
            <p className="text-xs text-[#808080] leading-relaxed">
              Add your first stock to begin tracking your investments, monitoring daily profit/loss, and analyzing asset allocations.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={handleOpenAddHolding}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#22C55E] text-black font-bold text-sm rounded-lg hover:bg-[#22C55E]/90 transition-all cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add Stock</span>
            </button>
          </div>
        </Card>
      )}

      {/* Performance & Asset Breakdown (Only when holdings exist) */}
      {holdings.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Performance Chart */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Portfolio Performance Chart</h3>
                <p className="text-xs text-[#808080]">Monthly performance trajectory</p>
              </div>
              <span className="text-xs font-semibold text-[#22C55E] bg-[#22C55E]/10 px-2.5 py-1 rounded">
                +{summary.totalProfitLossPercentage.toFixed(2)}% Overall
              </span>
            </div>
            {isLoading ? (
              <LoadingSkeleton className="h-64" />
            ) : isError ? (
              <ErrorState message="Could not load performance chart." onRetry={refetch} />
            ) : (
              <PortfolioChart data={history} height={260} />
            )}
          </Card>

          {/* Asset Allocation Chart */}
          <Card className="flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-2">Asset Allocation Chart</h3>
              <p className="text-xs text-[#808080] mb-4">Position weight distribution</p>

              {isLoading ? (
                <div className="space-y-3">
                  <LoadingSkeleton className="h-6" />
                  <LoadingSkeleton className="h-6" />
                  <LoadingSkeleton className="h-6" />
                </div>
              ) : isError ? (
                <ErrorState message="Failed to load asset weights." onRetry={refetch} />
              ) : (
                <div className="space-y-3">
                  {allocation.map((item) => (
                    <div key={item.symbol} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">{item.symbol}</span>
                        <span className="text-[#B3B3B3]">{item.percentage}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#2A2A2A] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-white rounded-full"
                          style={{ width: `${Math.min(item.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-[#2A2A2A] text-xs text-[#808080] flex justify-between">
              <span>Total Positions: {holdings.length}</span>
              <span>Risk Level: Moderate</span>
            </div>
          </Card>
        </div>
      )}

      {/* Holdings Table */}
      {holdings.length > 0 && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Holdings Table</h3>
              <p className="text-xs text-[#808080]">Detailed listing of current assets</p>
            </div>
          </div>

          {isLoading ? (
            <LoadingSkeleton className="h-48" />
          ) : isError ? (
            <ErrorState message="Failed to load holdings table." onRetry={refetch} />
          ) : (
            <HoldingsTable
              holdings={holdings}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
            />
          )}
        </Card>
      )}

      {/* Modals */}
      <HoldingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveHolding}
        initialData={editingHolding}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        holding={deletingHolding}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
