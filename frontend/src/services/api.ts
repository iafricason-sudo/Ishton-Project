import axios from 'axios';
import { User, Event, Order, Ticket, TicketItem } from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data: { email: string; password: string; full_name: string; role: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

export const eventAPI = {
  getEvents: (params?: { status?: string; host_id?: number }) =>
    api.get('/events', { params }),
  getEventById: (id: number) => api.get(`/events/${id}`),
  getMyEvents: () => api.get('/events/my-events'),
  createEvent: (data: Partial<Event> & { ticket_types?: Partial<TicketType>[] }) =>
    api.post('/events', data),
  updateEvent: (id: number, data: Partial<Event>) =>
    api.put(`/events/${id}`, data),
  deleteEvent: (id: number) => api.delete(`/events/${id}`),
};

export const orderAPI = {
  createOrder: (data: { event_id: number; ticket_items: TicketItem[]; payment_method?: string }) =>
    api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my-orders'),
  getOrderById: (id: number) => api.get(`/orders/${id}`),
  getMyTickets: () => api.get('/orders/my-tickets'),
  getEventOrders: (eventId: number) => api.get(`/orders/event/${eventId}`),
};

export default api;
