import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, Banner, PaginatedResponse } from '~types';

export const fetchBanners = async (): Promise<PaginatedResponse<Banner>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Banner>>>('/banners');
  return response.data;
};

export const createBanner = async (payload: Partial<Banner>): Promise<Banner> => {
  const response = await apiFetch<ApiSuccess<Banner>>('/banners', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deleteBanner = async (id: string): Promise<Banner> => {
  const response = await apiFetch<ApiSuccess<Banner>>(`/banners/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};
