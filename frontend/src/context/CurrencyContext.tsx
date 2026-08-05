import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../services/api';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'JPY';

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  rates: Record<CurrencyCode, number>;
  formatCurrency: (amountUSD: number, digits?: number) => string;
}

const DEFAULT_RATES: Record<CurrencyCode, number> = {
  USD: 1.0,
  INR: 83.50,
  EUR: 0.92,
  JPY: 155.00,
};

const SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  INR: '₹',
  EUR: '€',
  JPY: '¥',
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('investor_view_currency');
    return (saved as CurrencyCode) || 'USD';
  });

  const [rates, setRates] = useState<Record<CurrencyCode, number>>(DEFAULT_RATES);

  useEffect(() => {
    apiClient.get('/currency/rates')
      .then((res) => {
        if (res.data?.rates) {
          setRates(res.data.rates);
        }
      })
      .catch(() => {
        // Fall back to default rates silently
      });
  }, []);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    localStorage.setItem('investor_view_currency', code);
  };

  const formatCurrency = (amountUSD: number, digits = 2): string => {
    const rate = rates[currency] || 1.0;
    const converted = amountUSD * rate;
    const sym = SYMBOLS[currency] || '$';

    if (currency === 'JPY') {
      return `${sym}${Math.round(converted).toLocaleString()}`;
    }

    return `${sym}${converted.toLocaleString(undefined, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, rates, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
};
