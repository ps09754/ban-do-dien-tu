import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, Brand, PaginatedResponse } from '~types';

export const fetchBrands = async (limit = 50): Promise<PaginatedResponse<Brand>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Brand>>>(
    `/brands?limit=${limit}&isActive=true`
  );
  return response.data;
};
