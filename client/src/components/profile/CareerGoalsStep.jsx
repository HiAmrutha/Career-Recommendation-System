import React from 'react'
import StepCard from './StepCard'
import FormInput from '../FormInput'

export default function CareerGoalsStep({ data, onChange }) {
  const setField = (key, value) => onChange({ ...data, [key]: value })

  return (
    <StepCard title="Career Goals" subtitle="Define your ambitions and expected job preferences.">
      <div className="grid grid-cols-1 gap-4">
        <FormInput name="desiredRole" placeholder="Target Role" value={data.desiredRole || ''} onChange={e => setField('desiredRole', e.target.value)} />
        <FormInput name="domain" placeholder="Preferred Industry" value={data.domain || ''} onChange={e => setField('domain', e.target.value)} />
        <FormInput name="careerLocation" placeholder="Preferred Job Location" value={data.location || ''} onChange={e => setField('location', e.target.value)} autoComplete="off" />
        <FormInput name="companies" placeholder="Target Companies" value={data.companies || ''} onChange={e => setField('companies', e.target.value)} />
        <textarea value={data.objective || ''} onChange={e => setField('objective', e.target.value)} placeholder="Career objective or summary" className="w-full rounded-3xl border border-slate-300 p-4 min-h-[140px] focus:outline-none focus:ring-2 focus:ring-blue-200" />
      </div>
    </StepCard>
  )
}
