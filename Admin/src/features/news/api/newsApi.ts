import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, NewsItem, PaginatedResponse } from '~types';

export const fetchNews = async (): Promise<PaginatedResponse<NewsItem>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<NewsItem>>>('/news');
  return response.data;
};

export const createNews = async (payload: Partial<NewsItem>): Promise<NewsItem> => {
  const response = await apiFetch<ApiSuccess<NewsItem>>('/news', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deleteNews = async (id: string): Promise<NewsItem> => {
  const response = await apiFetch<ApiSuccess<NewsItem>>(`/news/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};
