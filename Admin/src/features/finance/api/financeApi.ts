import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, IncomeExpense, PaginatedResponse } from '~types';

export const fetchFinance = async (): Promise<PaginatedResponse<IncomeExpense>> => {
  const response = await apiFetch<ApiSuccess<PaginatedResponse<IncomeExpense>>>('/finance');
  return response.data;
};

export const createFinance = async (payload: Partial<IncomeExpense>): Promise<IncomeExpense> => {
  const response = await apiFetch<ApiSuccess<IncomeExpense>>('/finance', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return response.data;
};

export const deleteFinance = async (id: string): Promise<IncomeExpense> => {
  const response = await apiFetch<ApiSuccess<IncomeExpense>>(`/finance/${id}`, {
    method: 'DELETE'
  });
  return response.data;
};
