import type { TeamMember, Chore, ChoreOccurrence, ChoreFormData } from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// Members
export const getMembers = () => request<TeamMember[]>('/api/members');
export const createMember = (data: { name: string; color: string }) =>
  request<TeamMember>('/api/members', { method: 'POST', body: JSON.stringify(data) });
export const updateMember = (id: number, data: Partial<TeamMember>) =>
  request<TeamMember>(`/api/members/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteMember = (id: number) =>
  request<void>(`/api/members/${id}`, { method: 'DELETE' });

// Chores
export const getChores = () => request<Chore[]>('/api/chores');
export const createChore = (data: ChoreFormData) =>
  request<Chore>('/api/chores', {
    method: 'POST',
    body: JSON.stringify({
      ...data,
      recurrence_days: data.recurrence_days.length ? JSON.stringify(data.recurrence_days) : null,
    }),
  });
export const updateChore = (id: number, data: ChoreFormData) =>
  request<Chore>(`/api/chores/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      ...data,
      recurrence_days: data.recurrence_days.length ? JSON.stringify(data.recurrence_days) : null,
    }),
  });
export const deleteChore = (id: number) =>
  request<void>(`/api/chores/${id}`, { method: 'DELETE' });

// Calendar
export const getCalendar = (year: number, month: number) =>
  request<ChoreOccurrence[]>(`/api/calendar?year=${year}&month=${month}`);

// Completions
export const markDone = (chore_id: number, occurrence_date: string) =>
  request<{ chore_id: number; occurrence_date: string; done: boolean }>('/api/completions', {
    method: 'POST',
    body: JSON.stringify({ chore_id, occurrence_date }),
  });
export const markUndone = (chore_id: number, occurrence_date: string) =>
  request<void>(`/api/completions/${chore_id}/${occurrence_date}`, { method: 'DELETE' });
