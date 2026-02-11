import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, PaginatedResponse, Product } from '~types';

export const fetchProducts = async (params?: {
  category?: string;
  brand?: string[];
  limit?: number;
  page?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  discounted?: boolean;
}): Promise<PaginatedResponse<Product>> => {
  const query = new URLSearchParams();
  if (params?.category) query.set('category', params.category);
  if (params?.brand?.length) query.set('brand', params.brand.join(','));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.page) query.set('page', String(params.page));
  if (params?.search) query.set('search', params.search);
  if (typeof params?.minPrice === 'number') query.set('minPrice', String(params.minPrice));
  if (typeof params?.maxPrice === 'number') query.set('maxPrice', String(params.maxPrice));
  if (params?.sort) query.set('sort', params.sort);
  if (params?.discounted) query.set('discounted', 'true');
  const qs = query.toString();
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Product>>>(`/products${qs ? `?${qs}` : ''}`);
  return response.data;
};

export const fetchProductById = async (id: string): Promise<Product> => {
  const response = await apiFetch<ApiSuccess<Product>>(`/products/${id}`);
  return response.data;
};

export const fetchProductsByCategory = async (
  categoryId: string,
  limit = 8
): Promise<PaginatedResponse<Product>> => {
  return fetchProducts({ category: categoryId, limit });
};

export const fetchDiscountedProducts = async (
  limit = 12
): Promise<PaginatedResponse<Product>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<Product>>>(
    `/products?discounted=true&limit=${limit}&sort=discount`
  );
  return response.data;
};
