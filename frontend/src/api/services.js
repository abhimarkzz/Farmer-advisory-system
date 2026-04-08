import api from './axiosInstance';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  refresh: (token) =>
    api.post('/auth/refresh-token', null, {
      headers: { 'X-Refresh-Token': token },
    }),
};

// ─── User ─────────────────────────────────────────────────────────────────────
export const userApi = {
  getMe: () => api.get('/users/me'),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  updateStatus: (id, status) =>
    api.patch(`/admin/users/${id}/status`, null, { params: { status } }),
};

// ─── Crops ────────────────────────────────────────────────────────────────────
export const cropApi = {
  getAll: (params) => api.get('/crops', { params }),
  getById: (id) => api.get(`/crops/${id}`),
  create: (data) => api.post('/crops', data),
  update: (id, d) => api.put(`/crops/${id}`, d),
  delete: (id) => api.delete(`/crops/${id}`),

  // Farmer's own crops
  getMyCrops: () => api.get('/my-crops'),
  addMyCrop: (data) => api.post('/my-crops', data),
  updateMyCrop: (id, d) => api.put(`/my-crops/${id}`, d),
  removeMyCrop: (id) => api.delete(`/my-crops/${id}`),
};

// ─── Advisories ───────────────────────────────────────────────────────────────
export const advisoryApi = {
  list: (params) => api.get('/advisories', { params }),
  getById: (id) => api.get(`/advisories/${id}`),
  byCrop: (cropId, params) => api.get(`/advisories/crop/${cropId}`, { params }),
  getRecommendations: (params) => api.get('/advisories/recommendations', { params }),
  create: (data) => api.post('/advisories', data),
  update: (id, d) => api.put(`/advisories/${id}`, d),
  delete: (id) => api.delete(`/advisories/${id}`),
};

// ─── Market Prices ────────────────────────────────────────────────────────────
export const marketApi = {
  todayByCrop: (cropId) => api.get(`/market-prices/crop/${cropId}/today`),
  byState: (state) => api.get(`/market-prices/state/${state}`),
  history: (cropId, market) =>
    api.get(`/market-prices/crop/${cropId}/history`, { params: { marketName: market } }),
  latest: (cropId, market) =>
    api.get(`/market-prices/crop/${cropId}/latest`, { params: { marketName: market } }),
  addPrice: (data) => api.post('/market-prices', data),
  updatePrice: (id, d) => api.put(`/market-prices/${id}`, d),
  deletePrice: (id) => api.delete(`/market-prices/${id}`),
};

// ─── Weather ──────────────────────────────────────────────────────────────────
export const weatherApi = {
  getWeather: (district, state) => api.get('/weather', { params: { district, state } }),
  getByCoords: (lat, lon) => api.get('/weather/coordinates', { params: { lat, lon } }),
};
