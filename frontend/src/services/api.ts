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
};

export const ticketService = {
  buyTicket: async (eventId: string, quantity: number) => {
    const response = await api.post('/tickets/buy', { eventId, quantity });
    return response.data;
  },

  getUserTickets: async () => {
    const response = await api.get('/tickets/my-tickets');
    return response.data;
  },

  scanTicket: async (ticketNumber: string) => {
    const response = await api.post('/tickets/scan', { ticketNumber });
    return response.data;
  },

  getEventTickets: async (eventId: string) => {
    const response = await api.get(`/tickets/event/${eventId}`);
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
export default api;
