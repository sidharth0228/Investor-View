export interface PortfolioHolding {
  id?: number;
  symbol: string;
  name: string;
  shares: number;
  buyPrice: number;
  currentPrice: number;
  profitLoss: number;
  profitLossPercentage: number;
  totalValue: number;
}

export interface HoldingCreatePayload {
  symbol: string;
  company_name: string;
  shares: number;
  buy_price: number;
  purchase_date?: string;
}

export interface HoldingUpdatePayload {
  symbol?: string;
  company_name?: string;
  shares?: number;
  buy_price?: number;
  purchase_date?: string;
}

export interface PortfolioSummaryData {
  totalValue: number;
  dayChange: number;
  dayChangePercentage: number;
  totalProfitLoss: number;
  totalProfitLossPercentage: number;
  cashBalance: number;
  investedBalance: number;
}

export interface PortfolioHistoryPoint {
  time: string;
  value: number;
}

export interface AssetAllocationItem {
  symbol: string;
  name: string;
  value: number;
  percentage: number;
}
