import React from 'react'
import { useToasts } from '../context/ToastContext'

export default function ToastContainer(){
  const { toasts, remove } = useToasts()
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3">
      {toasts.map(t => (
        <div key={t.id} className={`max-w-sm px-4 py-3 rounded shadow-lg border ${t.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-white border-slate-100 text-slate-800'}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-medium">{t.title || (t.type === 'error' ? 'Error' : 'Notice')}</div>
              {t.message && <div className="text-sm mt-1">{t.message}</div>}
            </div>
            <button onClick={() => remove(t.id)} className="text-slate-400">✕</button>
          </div>
        </div>
      ))}
    </div>
  )
}
