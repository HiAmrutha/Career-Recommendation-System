import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import authService from '../services/authService'
import PasswordStrength from '../components/PasswordStrength'
import FormInput from '../components/FormInput'
import { useToasts } from '../context/ToastContext'
import AuthShell from '../components/AuthShell'

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '', confirm: '', terms: false });
  const [fieldErrors, setFieldErrors] = useState({ email: '', mobile: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const emailRegex = /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/

  const validateEmail = email => {
    if (!emailRegex.test(email.trim())) return 'Please enter a valid email address.'
    return ''
  }

  const validateMobile = mobile => {
    if (!/^\d{10}$/.test(mobile)) return 'Please enter a valid 10-digit mobile number.'
    return ''
  }

  const validateField = (name, value) => {
    if (name === 'email') return validateEmail(value)
    if (name === 'mobile') return validateMobile(value)
    return ''
  }

  const handleChange = e => {
    const { name, type, checked, value } = e.target
    const nextValue = name === 'mobile' ? value.replace(/\D/g, '').slice(0, 10) : value

    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : nextValue }))

    if (name === 'email' || name === 'mobile') {
      setFieldErrors(prev => ({ ...prev, [name]: validateField(name, nextValue) }))
    }
  }

  const validate = () => {
    const emailError = validateEmail(form.email)
    const mobileError = validateMobile(form.mobile)

    setFieldErrors({ email: emailError, mobile: mobileError })

    if (!form.fullName || !form.email || !form.mobile || !form.password || !form.confirm) return 'Please fill required fields'
    if (emailError) return emailError
    if (mobileError) return mobileError
    if (form.password !== form.confirm) return 'Passwords do not match'
    if (form.password.length < 8) return 'Password must be at least 8 characters'
    if (!/[A-Z]/.test(form.password)) return 'Password must include at least one uppercase letter'
    if (!/[0-9]/.test(form.password)) return 'Password must include at least one number'
    if (!/[^A-Za-z0-9]/.test(form.password)) return 'Password must include at least one special character'
    if (!form.terms) return 'You must accept Terms & Conditions'
    return ''
  }

  const { push } = useToasts()

  const submit = async e => {
    e.preventDefault();
    const v = validate();
    if (v) return setError(v)
    setError(''); setLoading(true); setSuccess('')
    try {
      const signupData = { ...form, email: form.email.trim().toLowerCase() }
      const res = await authService.register(signupData)
      setSuccess('Registration successful. Redirecting to login...')
      push({ type: 'success', title: 'Registered', message: 'Registration successful' })
      setTimeout(() => navigate('/login'), 800)
    } catch (err) {
      const msg = err?.response?.data?.message || 'Registration failed'
      setError(msg)
      push({ type: 'error', title: 'Registration failed', message: msg })
    } finally { setLoading(false) }
  }

  return (
    <AuthShell title="Create your account" subtitle="Join the AI-powered career platform" variant="register">
      <div className="bg-white/90 rounded-3xl shadow-xl shadow-indigo-100/60 border border-white p-8 backdrop-blur">
        <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Create your account</h2>
        <p className="text-slate-600 text-sm mb-6">Join the AI-powered career platform</p>
        {error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-2xl p-3 mb-3">{error}</div>}
        {success && <div className="bg-green-50 text-green-700 border border-green-200 rounded-2xl p-3 mb-3">{success}</div>}
        <form onSubmit={submit} className="space-y-3" noValidate>
          <FormInput name="fullName" icon="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 8c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4Z" placeholder="Full Name" value={form.fullName} onChange={handleChange} />
          <FormInput name="email" type="email" icon="M16 4v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Zm-2 0L8 8.5 2 4h12Zm0 2.5-5.5 3.75L2 6.5V12h12V6.5Z" placeholder="Email" value={form.email} onChange={handleChange} error={fieldErrors.email} />
          <FormInput name="mobile" icon="M3 2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H3Zm0 1h10v10H3V3Zm2 2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1H5V5Zm0 3h6v1H5V8Zm0 2h6v1H5v-1Z" placeholder="Mobile Number" value={form.mobile} onChange={handleChange} error={fieldErrors.mobile} inputMode="numeric" maxLength={10} />
          <FormInput
            name="password"
            type={showPassword ? 'text' : 'password'}
            icon="M12 1a5 5 0 0 0-5 5v2H5.5A1.5 1.5 0 0 0 4 9.5v6A1.5 1.5 0 0 0 5.5 17h9A1.5 1.5 0 0 0 16 15.5v-6A1.5 1.5 0 0 0 14.5 8H13V6a5 5 0 0 0-5-5Zm-3 7V6a3 3 0 0 1 6 0v2H9Zm8 1.5v6h-9v-6h9Z"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            rightElement={<button type="button" onClick={() => setShowPassword(s => !s)} className="text-sm text-slate-500 hover:text-slate-700 transition">{showPassword ? 'Hide' : 'Show'}</button>}
          />
          <PasswordStrength password={form.password} />
          <FormInput name="confirm" type="password" icon="M12 1a5 5 0 0 0-5 5v2H5.5A1.5 1.5 0 0 0 4 9.5v6A1.5 1.5 0 0 0 5.5 17h9A1.5 1.5 0 0 0 16 15.5v-6A1.5 1.5 0 0 0 14.5 8H13V6a5 5 0 0 0-5-5Zm-3 7V6a3 3 0 0 1 6 0v2H9Zm8 1.5v6h-9v-6h9Z" placeholder="Confirm Password" value={form.confirm} onChange={handleChange} />
          <label className="flex items-center gap-2"><input type="checkbox" name="terms" checked={form.terms} onChange={handleChange} /> I accept the Terms & Conditions</label>
          <button className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-2xl hover:shadow-lg hover:-translate-y-1 transition font-semibold" disabled={loading}>
            {loading && <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {loading ? 'Creating...' : 'Sign Up'}
          </button>
        </form>
        <p className="text-sm mt-4 text-center text-slate-600">Already have an account? <Link to="/login" className="text-indigo-600 font-semibold hover:text-purple-600">Login</Link></p>
      </div>
    </AuthShell>
  )
}
