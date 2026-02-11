import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, Category, PaginatedResponse } from '~types';

export const fetchCategories = async (limit = 50): Promise<PaginatedResponse<Category>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Category>>>(
    `/categories?limit=${limit}&isActive=true`
  );
  return response.data;
};
