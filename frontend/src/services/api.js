import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

export const chatAPI = {
  startSession: async () => {
    const response = await api.post('/chat/start');
    return response.data;
  },

  sendMessage: async (message, sessionId) => {
    const response = await api.post('/chat', { message, sessionId });
    return response.data;
  },

  endSession: async (sessionId) => {
    const response = await api.delete(`/chat/${sessionId}`);
    return response.data;
  },
};

export const bookingAPI = {
  createBooking: async (bookingData) => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  getAllBookings: async (filters = {}) => {
    const response = await api.get('/bookings', { params: filters });
    return response.data;
  },

  getBookingById: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  updateBooking: async (id, bookingData) => {
    const response = await api.put(`/bookings/${id}`, bookingData);
    return response.data;
  },

  deleteBooking: async (id) => {
    const response = await api.delete(`/bookings/${id}`);
    return response.data;
  },
};

export const weatherAPI = {
  getWeather: async (date, location = 'Delhi') => {
    const response = await api.get('/weather', { params: { date, location } });
    return response.data;
  },
};

export default api;
