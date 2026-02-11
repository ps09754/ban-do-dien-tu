import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, FinanceReport, SalesGroupByPeriod, SalesGroupByProduct } from '~types';

export const fetchFinanceReport = async (): Promise<FinanceReport> => {
  const response = await apiFetch<ApiSuccess<FinanceReport>>('/reports/finance');
  return response.data;
};

export const fetchSalesReportByPeriod = async (group: 'day' | 'month' | 'year'): Promise<SalesGroupByPeriod[]> => {
  const response = await apiFetch<ApiSuccess<SalesGroupByPeriod[]>>(`/reports/sales?group=${group}`);
  return response.data;
};

export const fetchSalesReportByProduct = async (): Promise<SalesGroupByProduct[]> => {
  const response = await apiFetch<ApiSuccess<SalesGroupByProduct[]>>('/reports/sales?group=product');
  return response.data;
};
