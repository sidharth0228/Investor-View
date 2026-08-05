import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { User, Sliders, DollarSign, Clock, Bell, Info, LogOut } from 'lucide-react';
import { useTheme, type ThemeMode } from '../context/ThemeContext';
import { useCurrency, type CurrencyCode } from '../context/CurrencyContext';

export const Settings: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();

  const [timeZone, setTimeZone] = useState('UTC-5 (Eastern Time)');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [volatilityAlerts, setVolatilityAlerts] = useState(true);

  const handleLogout = () => {
    alert('User logout triggered.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <div className="border-b border-[#2A2A2A] pb-4">
        <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-[#808080] mt-1">
          Configure profile details, application appearance, currency formatting, and system alerts.
        </p>
      </div>

      {/* 1. Profile Section */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#2A2A2A]">
          <User className="w-4 h-4 text-[#808080]" />
          <h3 className="text-base font-bold text-white">Profile</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-[#808080] font-medium block mb-1">Full Name</label>
            <input
              type="text"
              readOnly
              value="Investor User"
              className="w-full bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#808080] font-medium block mb-1">Email Address</label>
            <input
              type="email"
              readOnly
              value="investor@investorview.app"
              className="w-full bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>
        </div>
      </Card>

      {/* 2. Appearance Section */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#2A2A2A]">
          <Sliders className="w-4 h-4 text-[#808080]" />
          <h3 className="text-base font-bold text-white">Appearance</h3>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-white block">Application Theme</span>
            <span className="text-xs text-[#808080]">Monochrome fintech interface style</span>
          </div>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as ThemeMode)}
            className="bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none cursor-pointer"
          >
            <option value="dark">Dark Theme (Default)</option>
            <option value="light">Light Theme</option>
          </select>
        </div>
      </Card>

      {/* 3. Currency Section */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#2A2A2A]">
          <DollarSign className="w-4 h-4 text-[#808080]" />
          <h3 className="text-base font-bold text-white">Currency</h3>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-white block">Display Currency</span>
            <span className="text-xs text-[#808080]">Currency symbol for asset values</span>
          </div>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none cursor-pointer"
          >
            <option value="USD">USD ($)</option>
            <option value="INR">INR (₹)</option>
            <option value="EUR">EUR (€)</option>
            <option value="JPY">JPY (¥)</option>
          </select>
        </div>
      </Card>

      {/* 4. Time Zone Section */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#2A2A2A]">
          <Clock className="w-4 h-4 text-[#808080]" />
          <h3 className="text-base font-bold text-white">Time Zone</h3>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-white block">Preferred Time Zone</span>
            <span className="text-xs text-[#808080]">Time format for chart timestamps</span>
          </div>
          <select
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
            className="bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none cursor-pointer"
          >
            <option value="UTC-5 (Eastern Time)">UTC-5 (Eastern Time)</option>
            <option value="UTC-8 (Pacific Time)">UTC-8 (Pacific Time)</option>
            <option value="UTC+0 (GMT)">UTC+0 (GMT)</option>
            <option value="UTC+5:30 (IST)">UTC+5:30 (IST)</option>
          </select>
        </div>
      </Card>

      {/* 5. Notifications Section */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#2A2A2A]">
          <Bell className="w-4 h-4 text-[#808080]" />
          <h3 className="text-base font-bold text-white">Notifications</h3>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-semibold text-white block">Price Volatility Alerts</span>
              <span className="text-xs text-[#808080]">Notify on large price swings</span>
            </div>
            <input
              type="checkbox"
              checked={volatilityAlerts}
              onChange={(e) => setVolatilityAlerts(e.target.checked)}
              className="w-4 h-4 rounded border-[#2A2A2A] bg-[#0A0A0A] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[#2A2A2A] pt-3">
            <div>
              <span className="text-sm font-semibold text-white block">Weekly Summary Digest</span>
              <span className="text-xs text-[#808080]">Receive email reports every Monday</span>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-4 h-4 rounded border-[#2A2A2A] bg-[#0A0A0A] cursor-pointer"
            />
          </div>
        </div>
      </Card>

      {/* 6. System Info & Session Control */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#2A2A2A]">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#808080]" />
            <h3 className="text-base font-bold text-white">Application Information</h3>
          </div>
          <span className="text-xs text-[#808080] font-mono">v1.0.0</span>
        </div>

        <div className="flex items-center justify-between text-xs text-[#808080]">
          <span>Build: Production Release</span>
          <span>Environment: Cloud Hosted</span>
        </div>

        <div className="pt-3 border-t border-[#2A2A2A] flex justify-end">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-[#EF4444]/10 border border-[#EF4444]/30 hover:bg-[#EF4444]/20 text-[#EF4444] rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </Card>
    </div>
  );
};
