import api from './api'

const register = data => api.post('/auth/register', {
  fullName: data.fullName,
  email: data.email,
  mobile: data.mobile,
  password: data.password
})

const login = data => api.post('/auth/login', { email: data.email, password: data.password })

export default { register, login }
