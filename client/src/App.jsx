import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProfileWizard from './pages/ProfileWizard'
import Header from './components/Header'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import ToastContainer from './components/ToastContainer'
import ProtectedRoute from './components/ProtectedRoute'

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  const targetPath = user ? '/dashboard' : null
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={targetPath} /> : <Landing />} />
      <Route path="/register" element={user ? <Navigate to={targetPath} /> : <Register />} />
      <Route path="/login" element={user ? <Navigate to={targetPath} /> : <Login />} />
      <Route path="/profile-wizard" element={<ProtectedRoute><ProfileWizard /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(129,140,248,0.20),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(34,211,238,0.18),_transparent_30%),linear-gradient(135deg,_#f8fbff_0%,_#eef4ff_45%,_#fdf2ff_100%)] text-slate-800">
          <Header />
          <AppRoutes />
          <ToastContainer />
        </div>
      </ToastProvider>
    </AuthProvider>
  )
}
