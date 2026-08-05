import React from 'react';
import { 
  BarChart3, 
  FileText, 
  Calculator, 
  TrendingUp, 
  Coins, 
  Calendar, 
  Users,
  Newspaper,
  UserCheck,
  Building,
  Award
} from 'lucide-react';

export type TabType = 
  | 'overview' 
  | 'financials' 
  | 'valuation' 
  | 'performance' 
  | 'dividends' 
  | 'earnings' 
  | 'competitors'
  | 'news'
  | 'analyst'
  | 'insiders'
  | 'holders';

interface CompanyTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const TABS: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { id: 'financials', label: 'Financials', icon: <FileText className="w-3.5 h-3.5" /> },
  { id: 'valuation', label: 'Valuation', icon: <Calculator className="w-3.5 h-3.5" /> },
  { id: 'performance', label: 'Performance', icon: <TrendingUp className="w-3.5 h-3.5" /> },
  { id: 'dividends', label: 'Dividends', icon: <Coins className="w-3.5 h-3.5" /> },
  { id: 'earnings', label: 'Earnings', icon: <Calendar className="w-3.5 h-3.5" /> },
  { id: 'competitors', label: 'Competitors', icon: <Users className="w-3.5 h-3.5" /> },
  { id: 'news', label: 'News', icon: <Newspaper className="w-3.5 h-3.5" /> },
  { id: 'analyst', label: 'Analyst', icon: <Award className="w-3.5 h-3.5" /> },
  { id: 'insiders', label: 'Insiders', icon: <UserCheck className="w-3.5 h-3.5" /> },
  { id: 'holders', label: 'Holders', icon: <Building className="w-3.5 h-3.5" /> },
];

export const CompanyTabs: React.FC<CompanyTabsProps> = React.memo(({ activeTab, onTabChange }) => {
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIndex = (index + 1) % TABS.length;
      onTabChange(TABS[nextIndex].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIndex = (index - 1 + TABS.length) % TABS.length;
      onTabChange(TABS[prevIndex].id);
    }
  };

  return (
    <div 
      role="tablist" 
      aria-label="Company Analysis Sub-navigation"
      className="flex items-center gap-1.5 border-b border-[#2A2A2A] pb-2 overflow-x-auto scrollbar-none"
    >
      {TABS.map((tab, idx) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3E3E3E] ${
              isActive
                ? 'bg-[#171717] text-white border border-[#2A2A2A] shadow-sm'
                : 'text-[#808080] hover:text-white hover:bg-[#171717]/50'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
});

CompanyTabs.displayName = 'CompanyTabs';
