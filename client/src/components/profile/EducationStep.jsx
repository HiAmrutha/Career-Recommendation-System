import React, { useState, useEffect } from 'react'
import FormInput from '../FormInput'
import StepCard from './StepCard'

const initialEntry = { level: '', institution: '', branch: '', score: '', year: '' }

export default function EducationStep({ education, onChange }) {
  const [entry, setEntry] = useState(initialEntry)
  const [editIndex, setEditIndex] = useState(-1)

  useEffect(() => {
    if (editIndex >= 0) setEntry(education[editIndex] || initialEntry)
    else setEntry(initialEntry)
  }, [editIndex, education])

  const addEducation = () => {
    if (!entry.level || !entry.institution) return
    const next = [...education]
    if (editIndex >= 0) {
      next[editIndex] = entry
    } else {
      next.push(entry)
    }
    onChange(next)
    setEditIndex(-1)
    setEntry(initialEntry)
  }

  const remove = idx => {
    const next = education.filter((_, index) => index !== idx)
    onChange(next)
  }

  return (
    <StepCard title="Education" subtitle="Add your education records and save your progress.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormInput name="level" placeholder="Education Level" value={entry.level} onChange={e => setEntry({ ...entry, level: e.target.value })} />
        <FormInput name="institution" placeholder="Institution Name" value={entry.institution} onChange={e => setEntry({ ...entry, institution: e.target.value })} />
        <FormInput name="branch" placeholder="Branch" value={entry.branch} onChange={e => setEntry({ ...entry, branch: e.target.value })} />
        <FormInput name="score" placeholder="Percentage / CGPA" value={entry.score} onChange={e => setEntry({ ...entry, score: e.target.value })} />
        <FormInput name="year" placeholder="Passing Year" value={entry.year} onChange={e => setEntry({ ...entry, year: e.target.value })} />
      </div>
      <button type="button" onClick={addEducation} className="inline-flex items-center gap-2 rounded-full bg-blue-600 text-white px-5 py-2 hover:bg-blue-700 transition">
        {editIndex >= 0 ? 'Save Education' : 'Add Education'}
      </button>
      <div className="space-y-3">
        {education.map((item, index) => (
          <div key={index} className="rounded-3xl border border-slate-200 p-4 bg-slate-50 flex flex-col sm:flex-row sm:justify-between gap-3">
            <div>
              <div className="font-semibold text-slate-900">{item.level} at {item.institution}</div>
              <div className="text-sm text-slate-500">{item.branch} • {item.score} • {item.year}</div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditIndex(index)} className="text-blue-600 hover:text-blue-800">Edit</button>
              <button type="button" onClick={() => remove(index)} className="text-red-600 hover:text-red-800">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </StepCard>
  )
}
