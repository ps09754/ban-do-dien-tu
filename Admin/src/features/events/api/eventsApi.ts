import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, EventItem, PaginatedResponse } from '~types';

export const fetchEvents = async (): Promise<PaginatedResponse<EventItem>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<EventItem>>>('/events');
  return response.data;
};

export const createEvent = async (payload: Partial<EventItem>): Promise<EventItem> => {
  const response = await apiFetch<ApiSuccess<EventItem>>('/events', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deleteEvent = async (id: string): Promise<EventItem> => {
  const response = await apiFetch<ApiSuccess<EventItem>>(`/events/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};
