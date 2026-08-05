import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { PortfolioHolding } from '../../types/portfolio';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  holding: PortfolioHolding | null;
  isLoading?: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  holding,
  isLoading = false,
}) => {
  if (!isOpen || !holding) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="w-full max-w-sm bg-[#171717] border border-[#2A2A2A] rounded-xl shadow-2xl overflow-hidden text-white">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2A2A2A]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
            <h3 id="delete-modal-title" className="text-base font-bold tracking-tight">
              Delete Holding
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

        <div className="p-5 space-y-4">
          <p className="text-xs text-[#B3B3B3] leading-relaxed">
            Are you sure you want to delete <strong className="text-white font-bold">{holding.symbol}</strong> ({holding.name}) from your portfolio? This action cannot be undone.
          </p>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#2A2A2A]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[#B3B3B3] hover:bg-[#2A2A2A] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={onConfirm}
              className="px-4 py-2 bg-[#EF4444] text-white hover:bg-[#EF4444]/90 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
            >
              {isLoading ? 'Deleting...' : 'Delete Holding'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
