import React, { useState, useEffect } from 'react';
import { X, Plus, Edit2 } from 'lucide-react';
import type { PortfolioHolding, HoldingCreatePayload } from '../../types/portfolio';

interface HoldingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: HoldingCreatePayload, id?: number) => void;
  initialData?: PortfolioHolding | null;
  isLoading?: boolean;
}

export const HoldingModal: React.FC<HoldingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  isLoading = false,
}) => {
  const [symbol, setSymbol] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [shares, setShares] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('2024-01-15');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setSymbol(initialData.symbol);
      setCompanyName(initialData.name);
      setShares(initialData.shares.toString());
      setBuyPrice(initialData.buyPrice.toString());
      setPurchaseDate('2024-01-15');
    } else {
      setSymbol('');
      setCompanyName('');
      setShares('');
      setBuyPrice('');
      setPurchaseDate('2024-01-15');
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedShares = parseFloat(shares);
    const parsedBuyPrice = parseFloat(buyPrice);

    if (!symbol.trim()) {
      setError('Ticker symbol is required.');
      return;
    }
    if (!companyName.trim()) {
      setError('Company name is required.');
      return;
    }
    if (isNaN(parsedShares) || parsedShares <= 0) {
      setError('Shares must be a positive number.');
      return;
    }
    if (isNaN(parsedBuyPrice) || parsedBuyPrice <= 0) {
      setError('Buy price must be a positive number.');
      return;
    }

    onSave(
      {
        symbol: symbol.trim().toUpperCase(),
        company_name: companyName.trim(),
        shares: parsedShares,
        buy_price: parsedBuyPrice,
        purchase_date: purchaseDate,
      },
      initialData?.id
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-[#171717] border border-[#2A2A2A] rounded-xl shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2A2A2A]">
          <div className="flex items-center gap-2">
            {initialData ? (
              <Edit2 className="w-4 h-4 text-[#B3B3B3]" />
            ) : (
              <Plus className="w-4 h-4 text-[#22C55E]" />
            )}
            <h3 id="modal-title" className="text-base font-bold tracking-tight">
              {initialData ? 'Edit Holding' : 'Add New Holding'}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[#808080] hover:text-white transition-colors p-1 rounded-md hover:bg-[#2A2A2A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-lg text-xs text-[#EF4444]">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#808080]">Ticker Symbol</label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="e.g. AAPL, NVDA, TSLA"
              className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-xs text-white placeholder-[#808080] focus:outline-none focus:border-[#3E3E3E]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#808080]">Company Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Apple Inc."
              className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-xs text-white placeholder-[#808080] focus:outline-none focus:border-[#3E3E3E]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#808080]">Shares Quantity</label>
              <input
                type="number"
                step="any"
                value={shares}
                onChange={(e) => setShares(e.target.value)}
                placeholder="e.g. 50"
                className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-xs text-white placeholder-[#808080] focus:outline-none focus:border-[#3E3E3E]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#808080]">Buy Price ($)</label>
              <input
                type="number"
                step="any"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                placeholder="e.g. 185.50"
                className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-xs text-white placeholder-[#808080] focus:outline-none focus:border-[#3E3E3E]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#808080]">Purchase Date</label>
            <input
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-xs text-white focus:outline-none focus:border-[#3E3E3E]"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#2A2A2A]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[#B3B3B3] hover:bg-[#2A2A2A] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-white text-black hover:bg-white/90 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : initialData ? 'Update Position' : 'Add Position'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
