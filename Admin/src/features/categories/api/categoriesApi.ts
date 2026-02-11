import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, Category, PaginatedResponse } from '~types';

export const fetchCategories = async (): Promise<PaginatedResponse<Category>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Category>>>('/categories');
  return response.data;
};

export const createCategory = async (payload: Partial<Category>): Promise<Category> => {
  const response = await apiFetch<ApiSuccess<Category>>('/categories', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deleteCategory = async (id: string): Promise<Category> => {
  const response = await apiFetch<ApiSuccess<Category>>(`/categories/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};

export const updateCategory = async (id: string, payload: Partial<Category>): Promise<Category> => {
  const response = await apiFetch<ApiSuccess<Category>>(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
  return response.data;
};
