import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NavLink, useNavigate, useParams, useLocation } from 'react-router-dom';
import { LayoutDashboard, PieChart, Settings, HelpCircle, Building2, Star } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { SearchInput } from '../ui/SearchInput';
import { getCompanies } from '../../services/companyService';
import { Badge } from '../ui/Badge';
import { LoadingSkeleton } from '../ui/LoadingSkeleton';
import { useDebounce } from '../../hooks/useDebounce';

export const Sidebar: React.FC = React.memo(() => {
  const [companySearch, setCompanySearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const debouncedSearch = useDebounce(companySearch, 300);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { ticker } = useParams<{ ticker?: string }>();
  const listRef = useRef<HTMLDivElement>(null);

  const { data: companies = [], isLoading, isError } = useQuery({
    queryKey: ['companies'],
    queryFn: getCompanies,
  });

  const filteredCompanies = React.useMemo(() => {
    return companies.filter(
      (c) =>
        c.symbol.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        c.name.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
  }, [companies, debouncedSearch]);

  // Reset selected index when search changes
  useEffect(() => {
    setSelectedIndex(-1);
  }, [debouncedSearch]);

  // Keyboard navigation handler
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (filteredCompanies.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filteredCompanies.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredCompanies.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < filteredCompanies.length) {
          navigate(`/company/${filteredCompanies[selectedIndex].symbol}`);
        } else if (filteredCompanies.length > 0) {
          navigate(`/company/${filteredCompanies[0].symbol}`);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setCompanySearch('');
        setSelectedIndex(-1);
      }
    },
    [filteredCompanies, selectedIndex, navigate]
  );

  return (
    <aside 
      aria-label="Main Navigation Sidebar"
      className="fixed top-16 left-0 bottom-0 w-64 bg-[#0A0A0A] border-r border-[#2A2A2A] z-30 flex flex-col justify-between p-4 overflow-hidden"
    >
      {/* Top Section: Primary Nav & Companies Section */}
      <div className="flex flex-col gap-4 overflow-hidden flex-1">
        {/* Main Navigation Links */}
        <nav aria-label="Primary" className="flex flex-col gap-1">
          <NavLink
            to="/"
            end
            aria-label="Navigate to Dashboard"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3E3E3E] ${
                isActive
                  ? 'bg-[#171717] text-white border border-[#2A2A2A]'
                  : 'text-[#B3B3B3] hover:text-white hover:bg-[#171717]/60'
              }`
            }
          >
            <LayoutDashboard className="w-4 h-4 text-[#B3B3B3]" />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/portfolio"
            aria-label="Navigate to Portfolio"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3E3E3E] ${
                isActive
                  ? 'bg-[#171717] text-white border border-[#2A2A2A]'
                  : 'text-[#B3B3B3] hover:text-white hover:bg-[#171717]/60'
              }`
            }
          >
            <PieChart className="w-4 h-4 text-[#B3B3B3]" />
            <span>Portfolio</span>
          </NavLink>

          <NavLink
            to="/watchlist"
            aria-label="Navigate to Watchlist"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3E3E3E] ${
                isActive
                  ? 'bg-[#171717] text-white border border-[#2A2A2A]'
                  : 'text-[#B3B3B3] hover:text-white hover:bg-[#171717]/60'
              }`
            }
          >
            <Star className="w-4 h-4 text-[#B3B3B3]" />
            <span>Watchlist</span>
          </NavLink>
        </nav>

        {/* Divider */}
        <div className="h-px bg-[#2A2A2A] my-1" />

        {/* COMPANIES Section */}
        <div className="flex flex-col overflow-hidden flex-1">
          <div className="flex items-center gap-2 px-1 mb-2">
            <Building2 className="w-3.5 h-3.5 text-[#808080]" />
            <span className="text-xs font-semibold text-[#808080] uppercase tracking-wider">
              Companies
            </span>
          </div>

          {/* Search Input with Keyboard & Debounce Support */}
          <div className="mb-2" role="search">
            <SearchInput
              value={companySearch}
              onChange={setCompanySearch}
              onKeyDown={handleKeyDown}
              placeholder="Search companies..."
              className="text-xs focus-visible:ring-1 focus-visible:ring-[#3E3E3E]"
              aria-label="Search company watchlist"
            />
          </div>

          {/* Scrollable Company List */}
          <div
            ref={listRef}
            role="listbox"
            aria-label="Company watchlist selection list"
            className="flex-1 overflow-y-auto pr-1 flex flex-col gap-1"
          >
            {isLoading ? (
              <div className="space-y-2 py-2">
                <LoadingSkeleton className="h-9 w-full" />
                <LoadingSkeleton className="h-9 w-full" />
                <LoadingSkeleton className="h-9 w-full" />
              </div>
            ) : isError ? (
              <div className="px-2 py-4 text-xs text-[#EF4444] text-center">
                Failed to load companies
              </div>
            ) : filteredCompanies.length > 0 ? (
              filteredCompanies.map((company, index) => {
                const isSelectedRoute =
                  location.pathname.startsWith('/company/') &&
                  ticker?.toUpperCase() === company.symbol.toUpperCase();
                const isKeyboardFocused = index === selectedIndex;

                return (
                  <button
                    key={company.symbol}
                    role="option"
                    aria-selected={isSelectedRoute || isKeyboardFocused}
                    onClick={() => navigate(`/company/${company.symbol}`)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-all flex items-center justify-between text-xs border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3E3E3E] ${
                      isSelectedRoute || isKeyboardFocused
                        ? 'bg-[#222222] border-[#3E3E3E] text-white font-semibold'
                        : 'border-transparent text-[#B3B3B3] hover:bg-[#171717] hover:text-white'
                    }`}
                  >
                    <div className="flex flex-col truncate pr-2">
                      <span className="font-bold tracking-tight text-white">
                        {company.symbol}
                      </span>
                      <span className="text-[10px] text-[#808080] truncate">
                        {company.name}
                      </span>
                    </div>
                    <Badge value={company.dailyPercentage} showIcon={false} />
                  </button>
                );
              })
            ) : (
              <div className="px-2 py-8 text-xs text-[#808080] text-center flex flex-col items-center justify-center gap-1">
                <Building2 className="w-6 h-6 text-[#3E3E3E]" />
                <span>No companies found</span>
                <span className="text-[10px] text-[#555555]">Try matching symbol or name</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Settings & Support */}
      <div className="pt-3 border-t border-[#2A2A2A] flex flex-col gap-1">
        <NavLink
          to="/settings"
          aria-label="Navigate to Settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3E3E3E] ${
              isActive
                ? 'bg-[#171717] text-white border border-[#2A2A2A]'
                : 'text-[#B3B3B3] hover:text-white hover:bg-[#171717]/60'
            }`
          }
        >
          <Settings className="w-4 h-4 text-[#B3B3B3]" />
          <span>Settings</span>
        </NavLink>

        <button
          onClick={() => alert('Support & Help desk available 24/7.')}
          aria-label="Support & Help Desk"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B3B3B3] hover:text-white hover:bg-[#171717]/60 transition-colors w-full text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3E3E3E]"
        >
          <HelpCircle className="w-4 h-4 text-[#B3B3B3]" />
          <span>Support</span>
        </button>
      </div>
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';
