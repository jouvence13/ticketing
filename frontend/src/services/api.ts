import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: async (name: string, email: string, password: string, role: string) => {
    const response = await api.post('/auth/register', { name, email, password, role });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  requestPasswordReset: async (email: string) => {
    const response = await api.post('/auth/password/forgot', { email });
    return response.data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const response = await api.post('/auth/password/reset', { token, newPassword });
    return response.data;
  },
};

export const eventService = {
  getEvents: async () => {
    const response = await api.get('/events');
    return response.data;
  },

  getEventById: async (id: string) => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  },

  createEvent: async (eventData: any) => {
    const response = await api.post('/events', eventData);
    return response.data;
  },

  updateEvent: async (id: string, eventData: any) => {
    const response = await api.put(`/events/${id}`, eventData);
    return response.data;
  },

  deleteEvent: async (id: string) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },

  getMyEvents: async () => {
    const response = await api.get('/events/organizer/my-events');
    return response.data;
  },

  getEventStats: async (eventId: string) => {
    const response = await api.get(`/events/${eventId}/stats`);
    return response.data;
  },
};

export const ticketService = {
  buyTicket: async (eventId: string, quantity: number, ticketTypeId?: string) => {
    const response = await api.post('/tickets/buy', { eventId, quantity, ticketTypeId });
    return response.data;
  },

  getUserTickets: async () => {
    const response = await api.get('/tickets/my-tickets');
    return response.data;
  },

  scanTicket: async (ticketNumber: string, direction?: 'IN' | 'OUT', entryPointId?: string) => {
    const response = await api.post('/tickets/scan', { ticketNumber, direction, entryPointId });
    return response.data;
  },

  cancelTicket: async (ticketId: string, reason: string) => {
    const response = await api.post(`/tickets/${ticketId}/cancel`, { reason });
    return response.data;
  },

  refundTicket: async (ticketId: string, amount: number) => {
    const response = await api.post(`/tickets/${ticketId}/refund`, { amount });
    return response.data;
  },

  getEventTickets: async (eventId: string) => {
    const response = await api.get(`/tickets/event/${eventId}`);
    return response.data;
  },

  exportEventTickets: async (eventId: string) => {
    const response = await api.get(`/tickets/event/${eventId}/export`, { responseType: 'blob' });
    return response.data;
  },

  getDynamicQr: async (ticketId: string) => {
    const response = await api.get(`/tickets/qr/${ticketId}`);
    return response.data;
  },
};

export const favoriteService = {
  addFavorite: async (eventId: string) => {
    const response = await api.post(`/favorites/${eventId}`);
    return response.data;
  },

  removeFavorite: async (eventId: string) => {
    const response = await api.delete(`/favorites/${eventId}`);
    return response.data;
  },

  getUserFavorites: async () => {
    const response = await api.get('/favorites');
    return response.data;
  },

  isFavorite: async (eventId: string) => {
    const response = await api.get(`/favorites/${eventId}`);
    return response.data;
  },
};

export const reviewService = {
  createReview: async (eventId: string, rating: number, comment?: string) => {
    const response = await api.post(`/reviews/event/${eventId}`, { rating, comment });
    return response.data;
  },

  getEventReviews: async (eventId: string) => {
    const response = await api.get(`/reviews/event/${eventId}`);
    return response.data;
  },

  deleteReview: async (reviewId: string) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  },
};

export const adminService = {
  listUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  updateUserRole: async (userId: string, role: string) => {
    const response = await api.patch(`/admin/users/${userId}/role`, { role });
    return response.data;
  },
  listTickets: async () => {
    const response = await api.get('/admin/tickets');
    return response.data;
  },
  updateTicketStatus: async (ticketId: string, status: 'active' | 'blocked') => {
    const response = await api.patch(`/admin/tickets/${ticketId}/status`, { status });
    return response.data;
  },
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
};

export const agentService = {
  createAgent: async (name: string, email: string, password: string, phone?: string) => {
    const response = await api.post('/agents/agents', { name, email, password, phone });
    return response.data;
  },

  listAgents: async () => {
    const response = await api.get('/agents/agents');
    return response.data;
  },

  getAgentPermissions: async (agentId: string) => {
    const response = await api.get(`/agents/agents/${agentId}/permissions`);
    return response.data;
  },

  createEntryPoint: async (eventId: string, name: string, description?: string) => {
    const response = await api.post('/agents/entry-points', { eventId, name, description });
    return response.data;
  },

  listEntryPoints: async (eventId: string) => {
    const response = await api.get(`/agents/entry-points/event/${eventId}`);
    return response.data;
  },

  updateEntryPoint: async (entryPointId: string, name: string, description: string, isActive: boolean) => {
    const response = await api.put(`/agents/entry-points/${entryPointId}`, { name, description, isActive });
    return response.data;
  },

  deleteEntryPoint: async (entryPointId: string) => {
    const response = await api.delete(`/agents/entry-points/${entryPointId}`);
    return response.data;
  },

  assignAgent: async (agentId: string, entryPointId: string) => {
    const response = await api.post('/agents/permissions', { agentId, entryPointId });
    return response.data;
  },

  removeAgent: async (agentId: string, entryPointId: string) => {
    const response = await api.delete(`/agents/permissions/${agentId}/${entryPointId}`);
    return response.data;
  },
};

export const statsService = {
  getSalesByDay: async (eventId?: string) => {
    const url = eventId ? `/stats/sales/by-day/event/${eventId}` : '/stats/sales/by-day';
    const response = await api.get(url);
    return response.data;
  },

  getScansByHour: async (eventId?: string) => {
    const url = eventId ? `/stats/scans/by-hour/event/${eventId}` : '/stats/scans/by-hour';
    const response = await api.get(url);
    return response.data;
  },

  getRevenueByTicketType: async (eventId?: string) => {
    const url = eventId ? `/stats/revenue/by-type/event/${eventId}` : '/stats/revenue/by-type';
    const response = await api.get(url);
    return response.data;
  },

  getTicketStatusDistribution: async (eventId?: string) => {
    const url = eventId ? `/stats/tickets/status-distribution/event/${eventId}` : '/stats/tickets/status-distribution';
    const response = await api.get(url);
    return response.data;
  },

  getEventRealtimeStats: async (eventId: string) => {
    const response = await api.get(`/stats/event/${eventId}/realtime`);
    return response.data;
  },
};

export default api;
