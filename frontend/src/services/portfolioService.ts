import type {
  PortfolioHolding,
  PortfolioSummaryData,
  PortfolioHistoryPoint,
  AssetAllocationItem,
  HoldingCreatePayload,
  HoldingUpdatePayload,
} from '../types/portfolio';
import { apiClient } from './api';
import {
  mockPortfolioSummary,
  mockHoldings,
  mockPortfolioHistory,
} from '../data/mockPortfolio';

export interface PortfolioFullResponse {
  summary: PortfolioSummaryData;
  holdings: PortfolioHolding[];
  allocation: AssetAllocationItem[];
  history: PortfolioHistoryPoint[];
}

export const getPortfolio = async (): Promise<PortfolioFullResponse> => {
  try {
    const response = await apiClient.get<PortfolioFullResponse>('/portfolio');
    return response.data;
  } catch (error) {
    console.warn('Falling back to local mock portfolio dataset for getPortfolio');
    const mockAllocation: AssetAllocationItem[] = mockHoldings.slice(0, 5).map((h) => ({
      symbol: h.symbol,
      name: h.name,
      value: h.totalValue,
      percentage: Number(((h.totalValue / mockPortfolioSummary.totalValue) * 100).toFixed(1)),
    }));

    return {
      summary: mockPortfolioSummary,
      holdings: mockHoldings,
      allocation: mockAllocation,
      history: mockPortfolioHistory,
    };
  }
};

export const createHolding = async (payload: HoldingCreatePayload): Promise<{ message: string; id: number }> => {
  const response = await apiClient.post('/portfolio', payload);
  return response.data;
};

export const updateHolding = async (id: number, payload: HoldingUpdatePayload): Promise<{ message: string; id: number }> => {
  const response = await apiClient.put(`/portfolio/${id}`, payload);
  return response.data;
};

export const deleteHolding = async (id: number): Promise<{ message: string; id: number }> => {
  const response = await apiClient.delete(`/portfolio/${id}`);
  return response.data;
};

export const getPortfolioSummary = async (): Promise<PortfolioSummaryData> => {
  const data = await getPortfolio();
  return data.summary;
};

export const getHoldings = async (): Promise<PortfolioHolding[]> => {
  const data = await getPortfolio();
  return data.holdings;
};

export const getPortfolioHistory = async (): Promise<PortfolioHistoryPoint[]> => {
  const data = await getPortfolio();
  return data.history;
};

export const getPortfolioAllocation = async (): Promise<AssetAllocationItem[]> => {
  const data = await getPortfolio();
  return data.allocation;
};
