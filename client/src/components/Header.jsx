import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuth()
  return (
    <header className="bg-white shadow">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">AI</div>
          <div>
            <Link to="/" className="text-lg font-semibold">AI-Powered Career Intelligence</Link>
            <div className="text-sm text-slate-500">Career Intelligence Platform</div>
          </div>
        </div>
        <nav className="flex items-center gap-4">
          {!user && (
            <>
              <button onClick={() => navigate('/login')} className="px-4 py-2 rounded-md text-sm">Login</button>
              <button onClick={() => navigate('/register')} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm">Sign Up</button>
            </>
          )}
          {user && (
            <div className="flex items-center gap-3">
              <div className="text-sm text-slate-700">{user.fullName}</div>
              <button onClick={() => { logout(); navigate('/login') }} className="px-3 py-2 bg-red-50 text-red-600 rounded">Logout</button>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
