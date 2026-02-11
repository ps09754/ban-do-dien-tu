import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, Brand, PaginatedResponse } from '~types';

export const fetchBrands = async (): Promise<PaginatedResponse<Brand>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Brand>>>('/brands');
  return response.data;
};

export const createBrand = async (payload: Partial<Brand>): Promise<Brand> => {
  const response = await apiFetch<ApiSuccess<Brand>>('/brands', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deleteBrand = async (id: string): Promise<Brand> => {
  const response = await apiFetch<ApiSuccess<Brand>>(`/brands/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};
