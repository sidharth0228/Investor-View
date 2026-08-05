import React, { useState } from 'react';
import { SearchInput } from '../ui/SearchInput';
import { Bell, Sun, Moon, User, TrendingUp, Command, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { mockCompanies } from '../../data/mockCompanies';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency, type CurrencyCode } from '../../context/CurrencyContext';
import { useAuth } from '../../context/AuthContext';
import { CommandPaletteModal } from './CommandPaletteModal';

export const Navbar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState(false);
  const navigate = useNavigate();

  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const { user, isAuthenticated, logout } = useAuth();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    logout();
    queryClient.clear();
    navigate('/login');
  };

  const filteredCompanies = searchQuery.trim()
    ? mockCompanies.filter(
        (c) =>
          c.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleSelectCompany = (symbol: string) => {
    navigate(`/company/${symbol}`);
    setSearchQuery('');
    setIsSearchFocused(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-[#0A0A0A] border-b border-[#2A2A2A] z-40 px-6 flex items-center justify-between">
      {/* Brand Logo & Tagline */}
      <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/')}>
        <div className="w-10 h-10 rounded-xl bg-[#171717] border border-[#2A2A2A] flex items-center justify-center text-white shadow-sm">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="text-base font-bold text-white tracking-tight block">
            Investor View
          </span>
          <span className="text-[10px] text-[#808080] font-medium tracking-wide block uppercase">
            Analyze Smarter. Invest Better.
          </span>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="relative w-64 sm:w-80 md:w-96">
        <SearchInput
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setIsSearchFocused(true);
          }}
          placeholder="Search ticker, company or asset..."
        />

        {/* Global Search Results Dropdown */}
        {isSearchFocused && searchQuery.trim() && (
          <div className="absolute top-full mt-2 left-0 right-0 bg-[#171717] border border-[#2A2A2A] rounded-xl shadow-2xl overflow-hidden z-50 max-h-72 overflow-y-auto">
            {filteredCompanies.length > 0 ? (
              filteredCompanies.map((company) => (
                <div
                  key={company.symbol}
                  onClick={() => handleSelectCompany(company.symbol)}
                  className="px-4 py-2.5 hover:bg-[#222222] cursor-pointer flex items-center justify-between transition-colors border-b border-[#2A2A2A]/40 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-white">{company.symbol}</span>
                    <span className="text-xs text-[#808080] truncate max-w-[180px]">
                      {company.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-white">
                    ${company.currentPrice.toFixed(2)}
                  </span>
                </div>
              ))
            ) : (
              <div className="px-4 py-3 text-xs text-[#808080] text-center">
                No matching companies found
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls: Command Palette, Currency, Theme Toggle, Notifications, User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Command Palette Trigger */}
        <button
          onClick={() => setIsCmdPaletteOpen(true)}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#171717] border border-[#2A2A2A] text-xs font-semibold text-[#808080] hover:text-white transition-colors"
          title="Command Palette (Ctrl+K)"
        >
          <Command className="w-3.5 h-3.5" />
          <span className="font-mono text-[10px] bg-[#2A2A2A] px-1 rounded">⌘K</span>
        </button>

        {/* Currency Selector */}
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
          className="px-2.5 py-1.5 rounded-lg bg-[#171717] border border-[#2A2A2A] text-xs font-semibold text-white cursor-pointer focus:outline-none focus:border-[#3E3E3E]"
          title="Select Functional Currency"
        >
          <option value="USD">USD ($)</option>
          <option value="INR">INR (₹)</option>
          <option value="EUR">EUR (€)</option>
          <option value="JPY">JPY (¥)</option>
        </select>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-lg bg-[#171717] border border-[#2A2A2A] flex items-center justify-center text-[#B3B3B3] hover:text-white hover:border-[#3E3E3E] transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-white" />
          ) : (
            <Moon className="w-4 h-4 text-white" />
          )}
        </button>

        {/* Notifications Icon */}
        <button
          className="relative w-9 h-9 rounded-lg bg-[#171717] border border-[#2A2A2A] flex items-center justify-center text-[#B3B3B3] hover:text-white hover:border-[#3E3E3E] transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#22C55E]" />
        </button>

        {/* User Auth Section */}
        {isAuthenticated ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/settings')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#171717] border border-[#2A2A2A] hover:border-[#3E3E3E] text-white text-xs font-semibold transition-colors cursor-pointer"
              title="User Settings"
            >
              <User className="w-3.5 h-3.5 text-[#22C55E]" />
              <span className="max-w-[100px] truncate hidden md:inline">{user?.full_name}</span>
            </button>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 hover:bg-[#EF4444]/20 text-[#EF4444] text-xs font-bold transition-colors cursor-pointer"
              title="Log Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="px-3.5 py-1.5 text-xs font-bold text-black bg-white hover:bg-white/90 rounded-lg transition-colors cursor-pointer"
          >
            Sign In
          </button>
        )}
      </div>

      {/* Command Palette Modal */}
      <CommandPaletteModal
        isOpen={isCmdPaletteOpen}
        onClose={() => setIsCmdPaletteOpen(false)}
      />
    </header>
  );
};
