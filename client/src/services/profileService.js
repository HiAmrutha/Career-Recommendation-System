import api from './api'

const getProfile = () => api.get('/profile')
const saveProfile = data => api.post('/profile', data)
const uploadResume = formData => api.post('/profile/resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

export default { getProfile, saveProfile, uploadResume }
