import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// API functions
export const getLeagues = async () => {
  const response = await api.get('/api/leagues');
  return response.data.leagues;
};

export const getMatches = async (leagueId) => {
  const response = await api.get(`/api/leagues/${leagueId}/matches`);
  return response.data.matches;
};

export const getPrediction = async (matchId) => {
  const response = await api.get(`/api/matches/${matchId}/prediction`);
  return response.data;
};

export const getStats = async () => {
  const response = await api.get('/api/stats');
  return response.data;
};

export default api;