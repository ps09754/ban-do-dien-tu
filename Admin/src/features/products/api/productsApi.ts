import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, PaginatedResponse, Product } from '~types';

export const fetchProducts = async (limit = 20): Promise<PaginatedResponse<Product>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Product>>>(`/products?limit=${limit}`);
  return response.data;
};

export const fetchProductById = async (id: string): Promise<Product> => {
  const response = await apiFetch<ApiSuccess<Product>>(`/products/${id}`);
  return response.data;
};

export const searchProducts = async (keyword: string, limit = 8): Promise<PaginatedResponse<Product>> => {
  const query = new URLSearchParams();
  query.set('search', keyword);
  query.set('limit', String(limit));
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Product>>>(`/products?${query.toString()}`);
  return response.data;
};

export const createProduct = async (payload: Partial<Product>): Promise<Product> => {
  const response = await apiFetch<ApiSuccess<Product>>('/products', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deleteProduct = async (id: string): Promise<Product> => {
  const response = await apiFetch<ApiSuccess<Product>>(`/products/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};

export const updateProduct = async (id: string, payload: Partial<Product>): Promise<Product> => {
  const response = await apiFetch<ApiSuccess<Product>>(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
  return response.data;
};
