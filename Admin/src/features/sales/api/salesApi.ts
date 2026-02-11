import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, PaginatedResponse, Sale } from '~types';

export const fetchSales = async (): Promise<PaginatedResponse<Sale>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Sale>>>('/sales');
  return response.data;
};

export const createSale = async (payload: Partial<Sale>): Promise<Sale> => {
  const response = await apiFetch<ApiSuccess<Sale>>('/sales', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deleteSale = async (id: string): Promise<Sale> => {
  const response = await apiFetch<ApiSuccess<Sale>>(`/sales/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};
