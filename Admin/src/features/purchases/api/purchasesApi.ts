import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, PaginatedResponse, PurchaseInvoice } from '~types';

export const fetchPurchases = async (): Promise<PaginatedResponse<PurchaseInvoice>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<PurchaseInvoice>>>('/purchases');
  return response.data;
};

export const createPurchase = async (payload: Partial<PurchaseInvoice>): Promise<PurchaseInvoice> => {
  const response = await apiFetch<ApiSuccess<PurchaseInvoice>>('/purchases', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deletePurchase = async (id: string): Promise<PurchaseInvoice> => {
  const response = await apiFetch<ApiSuccess<PurchaseInvoice>>(`/purchases/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};
