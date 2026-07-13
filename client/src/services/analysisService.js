import api from './api'

const getDashboardAnalysis = () => api.get('/analysis/dashboard')

export default { getDashboardAnalysis }
