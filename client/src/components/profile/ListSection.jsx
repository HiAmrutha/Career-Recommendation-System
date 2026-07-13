import React from 'react'

export default function ListSection({ title, items, onEdit, onDelete }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold text-slate-900">{title}</h4>
      </div>
      <div className="space-y-3">
        {items.length === 0 && <div className="rounded-3xl border border-dashed border-slate-300 p-6 text-slate-500">No entries yet.</div>}
        {items.map((item, idx) => (
          <div key={idx} className="rounded-3xl border border-slate-200 p-4 bg-white shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-900">{item.title || item.institution || item.company || item.name || item.role}</div>
                <div className="text-sm text-slate-500 mt-1">{item.subtitle || item.branch || item.duration || item.description}</div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => onEdit(idx)} className="text-blue-600 hover:text-blue-800 text-sm">Edit</button>
                <button type="button" onClick={() => onDelete(idx)} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
}
