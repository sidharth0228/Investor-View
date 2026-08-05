import React, { useState, useRef, useEffect } from 'react';
import { SearchInput } from '../ui/SearchInput';
import { Bell, Sun, Moon, TrendingUp, Command, LogOut, Settings as SettingsIcon, ChevronDown, Shield } from 'lucide-react';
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
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const profileRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const { user, isAuthenticated, logout } = useAuth();
  const queryClient = useQueryClient();

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setIsProfileOpen(false);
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

  const getProviderBadge = (provider?: string) => {
    if (provider === 'google') return 'Google Account';
    if (provider === 'otp+google') return 'Email + Google';
    return 'Email OTP';
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-[#0A0A0A] border-b border-[#2A2A2A] z-40 px-6 flex items-center justify-between">
      {/* Brand Logo & Tagline */}
      <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/')}>
        <div className="w-10 h-10 rounded-xl bg-[#171717] border border-[#2A2A2A] flex items-center justify-center text-white shadow-sm">
          <TrendingUp className="w-5 h-5 text-[#22C55E]" />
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

        {/* Authenticated Profile Dropdown OR Unauthenticated Continue Button */}
        {isAuthenticated && user ? (
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 p-1.5 rounded-xl bg-[#171717] border border-[#2A2A2A] hover:border-[#3E3E3E] text-white transition-all cursor-pointer shadow-sm"
              title="Account Menu"
            >
              {user.profile_picture ? (
                <img
                  src={user.profile_picture}
                  alt={user.full_name || user.email}
                  className="w-7 h-7 rounded-lg object-cover border border-[#2A2A2A]"
                />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-[#22C55E]/20 border border-[#22C55E]/40 text-[#22C55E] flex items-center justify-center text-xs font-bold uppercase">
                  {user.email.charAt(0)}
                </div>
              )}
              <span className="text-xs font-semibold max-w-[110px] truncate hidden sm:inline">
                {user.full_name || user.email.split('@')[0]}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-[#808080] transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-[#171717] border border-[#2A2A2A] rounded-xl shadow-2xl overflow-hidden z-50 p-2 space-y-1">
                {/* User Info Header */}
                <div className="p-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg space-y-1">
                  <p className="text-xs font-bold text-white truncate">
                    {user.full_name || 'Investor'}
                  </p>
                  <p className="text-[11px] text-[#808080] truncate">{user.email}</p>
                  <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#22C55E]/10 border border-[#22C55E]/30 text-[10px] font-semibold text-[#22C55E] mt-1">
                    <Shield className="w-2.5 h-2.5" />
                    <span>{getProviderBadge(user.auth_provider)}</span>
                  </div>
                </div>

                {/* Dropdown Options */}
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-white hover:bg-[#2A2A2A] rounded-lg transition-colors cursor-pointer"
                >
                  <SettingsIcon className="w-4 h-4 text-[#808080]" />
                  <span>Settings & Profile</span>
                </button>

                <div className="border-t border-[#2A2A2A] my-1"></div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 text-xs font-bold text-black bg-white hover:bg-white/90 rounded-lg transition-all cursor-pointer shadow-sm"
          >
            Continue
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
