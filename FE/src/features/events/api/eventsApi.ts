import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, PaginatedResponse, EventItem } from '~types';

export const fetchEvents = async (): Promise<PaginatedResponse<EventItem>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<EventItem>>>('/events');
  return response.data;
};
