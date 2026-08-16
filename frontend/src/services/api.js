import axios from 'axios';

const API_BASE_URL = 'http://localhost:8050/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const checkHealth = () => api.get('/health');
export const predictLoan = (data) => api.post('/predict', data);
export const whatIfAnalysis = (baseInput, modifiedInput) => api.post('/what-if', { base_input: baseInput, modified_input: modifiedInput });
export const getApplications = (limit = 50) => api.get(`/applications?limit=${limit}`);
export const getApplicationById = (id) => api.get(`/applications/${id}`);
export const getAnalytics = () => api.get('/analytics');
export const getModelPerformance = () => api.get('/model-performance');
export const explainPrediction = (data) => api.post('/explain', data);
export const getRiskAssessment = (data) => api.post('/risk-assessment', data);
export const getLoanRecommendation = (data) => api.post('/loan-recommendation', data);

export default api;
