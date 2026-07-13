import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import authService from '../services/authService'
import { useAuth } from '../context/AuthContext'
import { useToasts } from '../context/ToastContext'
import FormInput from '../components/FormInput'
import AuthShell from '../components/AuthShell'

export default function Login(){
  const { login } = useAuth()
  const { push } = useToasts()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [error, setError] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handle = e => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async e =>{
    e.preventDefault();
    if(!form.email || !form.password) return setError('Please fill required fields')
    setError(''); setLoading(true)
    try{
      const res = await authService.login(form)
      login(res.data.token, res.data.user)
      push({ type: 'success', title: 'Signed in', message: 'Welcome back' })
      navigate('/profile-wizard')
    }catch(err){
      const msg = err?.response?.data?.message || 'Login failed'
      setError(msg)
      push({ type: 'error', title: 'Login failed', message: msg })
    } finally { setLoading(false) }
  }

  return (
    <AuthShell title="Welcome Back" subtitle="Sign in to your career platform" variant="login">
      <div className="bg-white/90 rounded-3xl shadow-xl shadow-cyan-100/60 border border-white p-8 backdrop-blur">
        <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Welcome Back</h2>
        <p className="text-slate-600 text-sm mb-6">Sign in to your career platform</p>
        {error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-2xl p-3 mb-4">{error}</div>}
        <form onSubmit={submit} className="space-y-3">
          <FormInput name="email" type="email" icon="M16 8A8 8 0 1 0 0 8a8 8 0 0 0 16 0Zm-8 1.5a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm0 1.5c-2.5 0-7.5 1.25-7.5 3.75V16h15v-1.25c0-2.5-5-3.75-7.5-3.75Z" placeholder="Email" value={form.email} onChange={handle} />
          <FormInput
            name="password"
            type={show ? 'text' : 'password'}
            icon="M12 1a5 5 0 0 0-5 5v2H5.5A1.5 1.5 0 0 0 4 9.5v6A1.5 1.5 0 0 0 5.5 17h9A1.5 1.5 0 0 0 16 15.5v-6A1.5 1.5 0 0 0 14.5 8H13V6a5 5 0 0 0-5-5Zm-3 7V6a3 3 0 0 1 6 0v2H9Zm8 1.5v6h-9v-6h9Z"
            placeholder="Password"
            value={form.password}
            onChange={handle}
            rightElement={<button type="button" onClick={() => setShow(s => !s)} className="text-sm text-slate-500 hover:text-slate-700 transition">{show ? 'Hide' : 'Show'}</button>}
          />
          <label className="flex items-center gap-2"><input type="checkbox" name="remember" checked={form.remember} onChange={handle} /> Remember Me</label>
          <button className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-4 py-3 rounded-2xl hover:shadow-lg hover:-translate-y-1 transition font-semibold">
            {loading && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {loading ? 'Signing in...' : 'Login'}
          </button>
          <div className="text-center mt-3">
            <button type="button" className="text-sm text-blue-600 hover:text-cyan-600 font-semibold">Forgot Password?</button>
          </div>
        </form>
        <div className="mt-6 pt-6 border-t border-slate-200">
          <p className="text-xs text-slate-500 text-center mb-4">Or continue with</p>
          <div className="flex gap-3">
            <button className="flex-1 border border-slate-300 py-2 rounded-xl hover:bg-blue-50 hover:border-blue-300 transition text-sm font-medium">Google</button>
            <button className="flex-1 border border-slate-300 py-2 rounded-xl hover:bg-blue-50 hover:border-blue-300 transition text-sm font-medium">Microsoft</button>
          </div>
        </div>
        <p className="text-sm mt-6 text-center text-slate-600">Don't have an account? <Link to="/register" className="text-blue-600 font-semibold hover:text-cyan-600">Sign Up</Link></p>
      </div>
    </AuthShell>
  )
}
