import type { HelpdeskApi } from '../types';
import { http } from './http';

function toQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

/** Implementação real: fala com o back-end Node.js. */
export const httpApi: HelpdeskApi = {
  login: (email, password) => http.post('/auth/login', { email, password }),
  me: () => http.get('/auth/me'),
  listTickets: (filters) => http.get(`/tickets${toQuery({ ...filters })}`),
  getTicket: (id) => http.get(`/tickets/${id}`),
  createTicket: (input) => http.post('/tickets', input),
  updateTicket: (id, input) => http.patch(`/tickets/${id}`, input),
  addComment: (ticketId, body, internal) => http.post(`/tickets/${ticketId}/comments`, { body, internal }),
  listUsers: () => http.get('/users'),
  getStats: () => http.get('/stats'),
};
