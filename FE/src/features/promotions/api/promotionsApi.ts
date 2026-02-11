import { apiFetch } from '@/shared/lib/api';
import type { ActivePromotionItem, ApiSuccess, PaginatedResponse, Promotion } from '~types';

export const fetchPromotions = async (): Promise<PaginatedResponse<Promotion>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Promotion>>>('/promotions');
  return response.data;
};

export const fetchActivePromotionItems = async (): Promise<{
  items: ActivePromotionItem[];
  total: number;
}> => {
  const response = await apiFetch<ApiSuccess<{ items: ActivePromotionItem[]; total: number }>>(
    '/promotions/active-items'
  );
  return response.data;
};
