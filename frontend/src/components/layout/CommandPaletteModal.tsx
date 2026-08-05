import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Command, X, ArrowRight, LayoutDashboard, PieChart, Star, Settings } from 'lucide-react';
import { mockCompanies } from '../../data/mockCompanies';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const pages = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard className="w-4 h-4 text-[#B3B3B3]" /> },
    { name: 'Portfolio', path: '/portfolio', icon: <PieChart className="w-4 h-4 text-[#B3B3B3]" /> },
    { name: 'Watchlist', path: '/watchlist', icon: <Star className="w-4 h-4 text-[#B3B3B3]" /> },
    { name: 'Settings', path: '/settings', icon: <Settings className="w-4 h-4 text-[#B3B3B3]" /> },
  ];

  const filteredCompanies = query.trim()
    ? mockCompanies.filter(
        (c) =>
          c.symbol.toLowerCase().includes(query.toLowerCase()) ||
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.sector.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const filteredPages = query.trim()
    ? pages.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    : pages;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="w-full max-w-xl bg-[#171717] border border-[#2A2A2A] rounded-xl shadow-2xl overflow-hidden text-white">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-[#2A2A2A] gap-3">
          <Search className="w-4 h-4 text-[#808080]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search companies..."
            className="w-full bg-transparent text-sm text-white placeholder-[#808080] focus:outline-none"
          />
          <button onClick={onClose} className="text-[#808080] hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {/* Navigation Pages */}
          <div>
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#808080]">
              Pages
            </div>
            {filteredPages.map((page) => (
              <div
                key={page.path}
                onClick={() => handleSelect(page.path)}
                className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#222222] cursor-pointer text-xs font-semibold transition-colors"
              >
                <div className="flex items-center gap-3">
                  {page.icon}
                  <span>{page.name}</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#808080]" />
              </div>
            ))}
          </div>

          {/* Companies */}
          {filteredCompanies.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#808080]">
                Companies
              </div>
              {filteredCompanies.map((c) => (
                <div
                  key={c.symbol}
                  onClick={() => handleSelect(`/company/${c.symbol}`)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#222222] cursor-pointer text-xs transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white">{c.symbol}</span>
                    <span className="text-[#808080]">{c.name}</span>
                  </div>
                  <span className="font-mono text-white font-semibold">${c.currentPrice.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-[#0A0A0A] border-t border-[#2A2A2A] flex items-center justify-between text-[11px] text-[#808080]">
          <div className="flex items-center gap-1">
            <Command className="w-3 h-3" />
            <span>Command Palette</span>
          </div>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
