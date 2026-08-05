import type {
  Company,
  ChartPoint,
  FinancialsData,
  ValuationMetrics,
  PerformanceMetrics,
  DividendInfo,
  EarningsData,
  Competitor,
  TimeFrame,
} from '../types/company';
import { apiClient } from './api';
import { mockCompanies } from '../data/mockCompanies';

export interface MarketMoversResponse {
  topGainers: Company[];
  topLosers: Company[];
}

export const getCompanies = async (): Promise<Company[]> => {
  try {
    const response = await apiClient.get<Company[]>('/companies');
    return response.data;
  } catch (error) {
    console.warn('Falling back to local mockCompanies dataset for getCompanies');
    return mockCompanies;
  }
};

export const getCompanyBySymbol = async (symbol?: string): Promise<Company> => {
  if (!symbol) return mockCompanies[0];
  try {
    const response = await apiClient.get<Company>(`/company/${symbol}`);
    return response.data;
  } catch (error) {
    console.warn(`Falling back to local mockCompanies dataset for getCompanyBySymbol(${symbol})`);
    const target = mockCompanies.find(
      (c) => c.symbol.toUpperCase() === symbol.toUpperCase()
    );
    return target || mockCompanies[0];
  }
};

export const getMarketMovers = async (): Promise<MarketMoversResponse> => {
  try {
    const response = await apiClient.get<MarketMoversResponse>('/market-movers');
    return response.data;
  } catch (error) {
    console.warn('Falling back to local mockCompanies dataset for getMarketMovers');
    const sorted = [...mockCompanies].sort((a, b) => b.dailyPercentage - a.dailyPercentage);
    const topGainers = sorted.filter((c) => c.dailyPercentage > 0).slice(0, 5);
    const topLosers = [...mockCompanies]
      .filter((c) => c.dailyPercentage < 0)
      .sort((a, b) => a.dailyPercentage - b.dailyPercentage)
      .slice(0, 5);

    return {
      topGainers: topGainers.length ? topGainers : sorted.slice(0, 5),
      topLosers: topLosers.length ? topLosers : sorted.slice(-5),
    };
  }
};

export const getTopGainers = async (): Promise<Company[]> => {
  const movers = await getMarketMovers();
  return movers.topGainers;
};

export const getCompanyChart = async (symbol: string, timeframe: TimeFrame = '1M'): Promise<ChartPoint[]> => {
  try {
    const response = await apiClient.get<ChartPoint[]>(`/company/${symbol}/chart`, {
      params: { timeframe },
    });
    return response.data;
  } catch (error) {
    console.warn(`Falling back for getCompanyChart(${symbol}, ${timeframe})`);
    const company = mockCompanies.find((c) => c.symbol.toUpperCase() === symbol.toUpperCase());
    return company?.chartData || [];
  }
};

// --- Phase 6 API Service Extensions ---

export const getCompanyFinancials = async (symbol: string): Promise<FinancialsData> => {
  try {
    const response = await apiClient.get<FinancialsData>(`/company/${symbol}/financials`);
    return response.data;
  } catch (error) {
    console.warn(`Falling back for getCompanyFinancials(${symbol})`);
    return {
      incomeStatement: [
        { metric: "Total Revenue", year1: "$394.33 B", year2: "$383.29 B", year3: "$394.33 B", year4: "$365.82 B", year5: "$274.52 B" },
        { metric: "Gross Profit", year1: "$170.78 B", year2: "$169.14 B", year3: "$170.78 B", year4: "$152.84 B", year5: "$104.96 B" },
        { metric: "Operating Income", year1: "$114.30 B", year2: "$114.30 B", year3: "$119.44 B", year4: "$108.95 B", year5: "$66.29 B" },
        { metric: "Net Income", year1: "$93.74 B", year2: "$96.99 B", year3: "$99.80 B", year4: "$94.68 B", year5: "$57.41 B" }
      ],
      balanceSheet: [
        { metric: "Cash & Cash Equivalents", year1: "$29.96 B", year2: "$29.96 B", year3: "$23.65 B", year4: "$34.94 B", year5: "$38.02 B" },
        { metric: "Total Assets", year1: "$352.58 B", year2: "$352.58 B", year3: "$352.75 B", year4: "$351.00 B", year5: "$323.88 B" },
        { metric: "Total Liabilities", year1: "$290.44 B", year2: "$290.44 B", year3: "$302.08 B", year4: "$287.91 B", year5: "$258.55 B" },
        { metric: "Stockholders' Equity", year1: "$62.15 B", year2: "$62.15 B", year3: "$50.67 B", year4: "$63.09 B", year5: "$65.34 B" }
      ],
      cashFlow: [
        { metric: "Operating Cash Flow", year1: "$116.43 B", year2: "$110.54 B", year3: "$122.15 B", year4: "$104.04 B", year5: "$80.67 B" },
        { metric: "Free Cash Flow", year1: "$106.98 B", year2: "$99.58 B", year3: "$111.44 B", year4: "$92.95 B", year5: "$73.36 B" }
      ]
    };
  }
};

export const getCompanyValuation = async (symbol: string): Promise<ValuationMetrics> => {
  try {
    const response = await apiClient.get<ValuationMetrics>(`/company/${symbol}/valuation`);
    return response.data;
  } catch (error) {
    console.warn(`Falling back for getCompanyValuation(${symbol})`);
    return {
      peRatio: 33.8,
      forwardPE: 29.4,
      pegRatio: 2.15,
      priceToBook: 46.1,
      priceToSales: 8.75,
      enterpriseValue: "$3.42 T",
      evToRevenue: 8.4,
      evToEbitda: 24.8,
      marketCap: "$3.44 T",
      bookValue: "$4.25"
    };
  }
};

export const getCompanyPerformance = async (symbol: string): Promise<PerformanceMetrics> => {
  try {
    const response = await apiClient.get<PerformanceMetrics>(`/company/${symbol}/performance`);
    return response.data;
  } catch (error) {
    console.warn(`Falling back for getCompanyPerformance(${symbol})`);
    return {
      revenueGrowth: "+6.1%",
      epsGrowth: "+9.5%",
      netIncomeGrowth: "+8.2%",
      operatingMargin: "30.7%",
      grossMargin: "46.2%",
      freeCashFlow: "$106.98 B",
      roe: "154.2%",
      roa: "22.1%",
      roic: "28.4%",
      debtToEquity: "145.2%",
      currentRatio: "0.87",
      quickRatio: "0.81"
    };
  }
};

export const getCompanyDividends = async (symbol: string): Promise<DividendInfo> => {
  try {
    const response = await apiClient.get<DividendInfo>(`/company/${symbol}/dividends`);
    return response.data;
  } catch (error) {
    console.warn(`Falling back for getCompanyDividends(${symbol})`);
    return {
      dividendYield: "0.45%",
      dividendRate: "$0.96",
      payoutRatio: "15.2%",
      exDividendDate: "May 10, 2024",
      history: [
        { date: "May 10, 2024", amount: 0.25 },
        { date: "Feb 09, 2024", amount: 0.24 },
        { date: "Nov 10, 2023", amount: 0.24 },
        { date: "Aug 11, 2023", amount: 0.24 }
      ]
    };
  }
};

export const getCompanyEarnings = async (symbol: string): Promise<EarningsData> => {
  try {
    const response = await apiClient.get<EarningsData>(`/company/${symbol}/earnings`);
    return response.data;
  } catch (error) {
    console.warn(`Falling back for getCompanyEarnings(${symbol})`);
    return {
      quarterly: [
        { quarter: "Q1 2024", revenue: "$119.58 B", estimate: "$117.97 B", eps: 2.18, epsEstimate: 2.10, surprisePercent: "+3.81%" },
        { quarter: "Q4 2023", revenue: "$89.50 B", estimate: "$89.31 B", eps: 1.46, epsEstimate: 1.39, surprisePercent: "+5.04%" },
        { quarter: "Q3 2023", revenue: "$81.80 B", estimate: "$81.69 B", eps: 1.26, epsEstimate: 1.19, surprisePercent: "+5.88%" }
      ],
      upcomingDate: "Oct 31, 2024"
    };
  }
};

export const getCompanyCompetitors = async (symbol: string): Promise<Competitor[]> => {
  try {
    const response = await apiClient.get<Competitor[]>(`/company/${symbol}/competitors`);
    return response.data;
  } catch (error) {
    console.warn(`Falling back for getCompanyCompetitors(${symbol})`);
    return mockCompanies
      .filter((c) => c.symbol.toUpperCase() !== symbol.toUpperCase())
      .slice(0, 5)
      .map((c) => ({
        symbol: c.symbol,
        name: c.name,
        currentPrice: c.currentPrice,
        dailyChange: c.dailyChange,
        dailyPercentage: c.dailyPercentage,
        marketCap: c.marketCap,
        peRatio: c.peRatio,
        logo: c.logo,
      }));
  }
};
