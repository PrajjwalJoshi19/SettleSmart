import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ss_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally: redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ss_token');
      localStorage.removeItem('ss_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// Groups
export const groupsAPI = {
  getMyGroups: () => api.get('/groups/mine'),
  createGroup: (data) => api.post('/groups', data),
  getGroup: (groupId) => api.get(`/groups/${groupId}`),
  addMember: (groupId, email) => api.post(`/groups/${groupId}/members`, { email }),
  removeMember: (groupId, userId) => api.delete(`/groups/${groupId}/members/${userId}`),
};

// Expenses
export const expensesAPI = {
  getExpenses: (groupId, params = {}) => api.get('/expenses', { params: { groupId, ...params } }),
  createExpense: (data) => api.post('/expenses', data),
  updateExpense: (id, data) => api.patch(`/expenses/${id}`, data),
  voidExpense: (id) => api.patch(`/expenses/${id}/void`),
  getBalances: (groupId) => api.get('/expenses/balances', { params: { groupId } }),
  getSettlementPlan: (groupId) => api.get('/expenses/settlement', { params: { groupId } }),
  getSettlementHistory: (groupId) => api.get('/expenses/settlement-history', { params: { groupId } }),
  getPendingSettlements: (groupId) => api.get('/expenses/settlement-pending', { params: { groupId } }),
  settleDebt: (data) => api.post('/expenses/settle', data),
  confirmSettlement: (settlementId) => api.patch(`/expenses/settle/${settlementId}/confirm`),
  disputeSettlement: (settlementId, reason) => api.patch(`/expenses/settle/${settlementId}/dispute`, { reason }),
  getStats: (groupId) => api.get('/expenses/stats', { params: { groupId } }),
  checkAnomaly: (data) => api.post('/expenses/check-anomaly', data),
};

export default api;
