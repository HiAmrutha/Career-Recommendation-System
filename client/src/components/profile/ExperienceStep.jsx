import React, { useState, useEffect } from 'react'
import StepCard from './StepCard'
import FormInput from '../FormInput'

const initialExp = { role: '', company: '', duration: '', description: '' }

export default function ExperienceStep({ experience, onChange }) {
  const [entry, setEntry] = useState(initialExp)
  const [editIndex, setEditIndex] = useState(-1)

  useEffect(() => {
    if (editIndex >= 0) setEntry(experience[editIndex] || initialExp)
    else setEntry(initialExp)
  }, [editIndex, experience])

  const saveEntry = () => {
    if (!entry.role || !entry.company) return
    const next = [...experience]
    if (editIndex >= 0) {
      next[editIndex] = entry
    } else {
      next.push(entry)
    }
    onChange(next)
    setEditIndex(-1)
  }

  const removeEntry = idx => {
    onChange(experience.filter((_, i) => i !== idx))
  }

  return (
    <StepCard title="Experience" subtitle="Record your internships, jobs, and contributions.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormInput name="role" placeholder="Role / Title" value={entry.role} onChange={e => setEntry({ ...entry, role: e.target.value })} />
        <FormInput name="company" placeholder="Company / Organization" value={entry.company} onChange={e => setEntry({ ...entry, company: e.target.value })} />
        <FormInput name="duration" placeholder="Duration (e.g. 6 months)" value={entry.duration} onChange={e => setEntry({ ...entry, duration: e.target.value })} />
        <textarea value={entry.description} onChange={e => setEntry({ ...entry, description: e.target.value })} placeholder="Summary of responsibilities" className="w-full rounded-3xl border border-slate-300 p-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-200 col-span-1 sm:col-span-2" />
      </div>
      <button type="button" onClick={saveEntry} className="rounded-full bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 transition">
        {editIndex >= 0 ? 'Update Experience' : 'Add Experience'}
      </button>
      <div className="space-y-3 mt-6">
        {experience.map((item, index) => (
          <div key={index} className="rounded-3xl border border-slate-200 p-4 bg-slate-50">
            <div className="flex justify-between items-start gap-3">
              <div>
                <p className="font-semibold text-slate-900">{item.role} at {item.company}</p>
                <p className="text-sm text-slate-600 mt-1">{item.duration}</p>
                <p className="text-sm text-slate-600 mt-2">{item.description}</p>
              </div>
              <div className="flex gap-2 text-sm text-slate-600">
                <button type="button" onClick={() => setEditIndex(index)} className="hover:text-blue-600">Edit</button>
                <button type="button" onClick={() => removeEntry(index)} className="hover:text-red-600">Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </StepCard>
  )
}
