import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, PaginatedResponse, Promotion } from '~types';

export const fetchPromotions = async (): Promise<PaginatedResponse<Promotion>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Promotion>>>('/promotions');
  return response.data;
};

export const createPromotion = async (payload: Partial<Promotion>): Promise<Promotion> => {
  const response = await apiFetch<ApiSuccess<Promotion>>('/promotions', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deletePromotion = async (id: string): Promise<Promotion> => {
  const response = await apiFetch<ApiSuccess<Promotion>>(`/promotions/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};
