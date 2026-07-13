import React from 'react'

export default function StepCard({ title, subtitle, children }) {
  return (
    <div className="bg-gradient-to-br from-white to-slate-50 rounded-3xl shadow-lg border border-indigo-100 p-6 transition hover:shadow-xl">
      <div className="mb-6">
        <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{title}</h3>
        {subtitle && <p className="text-sm text-slate-500 mt-2">{subtitle}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}
