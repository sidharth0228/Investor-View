export type TimeFrame = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | '5Y' | 'MAX';

export interface ChartPoint {
  time: string;
  price: number;
}

export interface CompanyListItem {
  symbol: string;
  name: string;
  exchange: string;
  currentPrice: number;
  dailyChange: number;
  dailyPercentage: number;
  logo?: string;
  high52W?: number;
  low52W?: number;
  volume?: string;
  marketCap?: string;
}

export interface Company {
  symbol: string;
  name: string;
  exchange: string;
  logo?: string;
  currentPrice: number;
  dailyChange: number;
  dailyPercentage: number;
  marketStatus?: string;
  lastUpdated?: string;

  // Financial Metrics
  openPrice: number;
  previousClose: number;
  dayHigh: number;
  dayLow: number;
  high52W: number;
  low52W: number;
  volume: string;
  avgVolume: string;
  marketCap: string;
  peRatio?: number;
  eps?: number;
  dividendYield?: string;
  beta?: number;
  sharesOutstanding?: string;

  // Overview Details
  description: string;
  sector: string;
  industry: string;
  ceo: string;
  headquarters: string;
  founded: string;
  employees: string;
  website: string;

  // Historical Chart Data
  chartData: ChartPoint[];
  timeframeData?: Record<TimeFrame, ChartPoint[]>;
}

// --- Phase 6 Extension Interfaces ---

export interface FinancialStatementItem {
  metric: string;
  year1: string;
  year2: string;
  year3: string;
  year4: string;
  year5: string;
}

export interface FinancialsData {
  incomeStatement: FinancialStatementItem[];
  balanceSheet: FinancialStatementItem[];
  cashFlow: FinancialStatementItem[];
}

export interface ValuationData {
  peRatio?: number;
  forwardPE?: number;
  pegRatio?: number;
  priceToBook?: number;
  priceToSales?: number;
  enterpriseValue: string;
  evToRevenue?: number;
  evToEbitda?: number;
  marketCap: string;
  bookValue: string;
}

export type ValuationMetrics = ValuationData;

export interface PerformanceData {
  revenueGrowth: string;
  epsGrowth: string;
  netIncomeGrowth: string;
  operatingMargin: string;
  grossMargin: string;
  freeCashFlow: string;
  roe: string;
  roa: string;
  roic: string;
  debtToEquity: string;
  currentRatio: string;
  quickRatio: string;
}

export type PerformanceMetrics = PerformanceData;

export interface DividendHistoryItem {
  date: string;
  amount: number;
}

export interface DividendData {
  dividendYield: string;
  dividendRate: string;
  payoutRatio: string;
  exDividendDate: string;
  history: DividendHistoryItem[];
}

export type DividendInfo = DividendData;

export interface QuarterlyEarningsItem {
  quarter: string;
  revenue: string;
  estimate: string;
  eps: number;
  epsEstimate: number;
  surprisePercent: string;
}

export interface EarningsData {
  quarterly: QuarterlyEarningsItem[];
  upcomingDate: string;
}

export interface CompetitorItem {
  symbol: string;
  name: string;
  currentPrice: number;
  dailyChange: number;
  dailyPercentage: number;
  marketCap: string;
  peRatio?: number;
  logo?: string;
}

export type Competitor = CompetitorItem;

// --- Research Extensions ---

export interface NewsArticle {
  headline: string;
  publisher: string;
  publishedTime: string;
  summary: string;
  url: string;
  thumbnail?: string;
}

export interface AnalystRatings {
  strongBuy: number;
  buy: number;
  hold: number;
  sell: number;
  strongSell: number;
  avgTarget: number;
  highTarget: number;
  lowTarget: number;
  consensus: string;
}

export interface InsiderTransaction {
  insiderName: string;
  position: string;
  transactionType: string;
  shares: string;
  price: string;
  value: string;
  date: string;
}

export interface InstitutionalHolder {
  institution: string;
  sharesHeld: string;
  percentage: string;
  value: string;
  quarter: string;
}

export interface MarketIndexItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  percentage: number;
}
