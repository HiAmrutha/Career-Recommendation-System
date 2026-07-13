import React from 'react'
import FormInput from '../FormInput'
import StepCard from './StepCard'

const genders = ['Female','Male','Other']

export default function PersonalDetailsStep({ data, onChange }) {
  const setField = (key, value) => onChange({ ...data.personalDetails, [key]: value })

  return (
    <StepCard title="Personal Details" subtitle="Tell us more about yourself.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormInput name="fullName" icon="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 8c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4Z" placeholder="Full Name" value={data.personalDetails.fullName || ''} onChange={e => setField('fullName', e.target.value)} />
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-3 text-slate-400">👤</span>
          <select value={data.personalDetails.gender || ''} onChange={e => setField('gender', e.target.value)} className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-200">
            <option value="">Select Gender</option>
            {genders.map(option => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>
        <FormInput name="dob" type="date" icon="M2 3h12v12H2V3Zm1 1v10h10V4H3Zm1 1h2v2H4V5Zm4 0h2v2H8V5Zm4 0h2v2h-2V5ZM4 8h8v1H4V8Zm0 2h8v1H4v-1Z" placeholder="Date of Birth" value={data.personalDetails.dob || ''} onChange={e => setField('dob', e.target.value)} />
        <FormInput name="phone" icon="M2 2h12v12H2V2Zm1 1v10h10V3H3Zm3 2h4v1H6V5Zm0 2h4v1H6V7Zm0 2h4v1H6V9Z" placeholder="Phone Number" value={data.personalDetails.phone || ''} onChange={e => setField('phone', e.target.value)} />
        <FormInput name="email" type="email" icon="M16 4v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Zm-2 0L8 8.5 2 4h12Zm0 2.5-5.5 3.75L2 6.5V12h12V6.5Z" placeholder="Email" value={data.personalDetails.email || ''} onChange={e => setField('email', e.target.value)} />
        <FormInput name="city" icon="M4.5 0a4.5 4.5 0 0 0 0 9h7a4.5 4.5 0 0 0 0-9h-7Zm0 1h7a3.5 3.5 0 0 1 0 7h-7a3.5 3.5 0 0 1 0-7Z" placeholder="City" value={data.personalDetails.city || ''} onChange={e => setField('city', e.target.value)} />
        <FormInput name="state" icon="M4 0h8v1H4V0Zm-1 2h10v1H3V2Zm0 2h10v1H3V4Zm0 2h10v1H3V6Zm0 2h10v1H3V8Zm0 2h10v1H3V10Zm0 2h10v1H3v-1Z" placeholder="State" value={data.personalDetails.state || ''} onChange={e => setField('state', e.target.value)} />
        <FormInput name="country" icon="M8 1.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-5 8.5h10v1H3v-1Zm0 2h10v1H3v-1Z" placeholder="Country" value={data.personalDetails.country || ''} onChange={e => setField('country', e.target.value)} />
        <FormInput name="linkedin" icon="M2 2h2v10H2V2Zm5 0h2v1h.03c.28-.53.96-1 1.97-1 2.1 0 2.5 1.38 2.5 3.17V12h-2V5.5c0-.77 0-1.76-1.07-1.76-.97 0-1.42.62-1.66 1.22-.09.22-.11.52-.11.82V12H7V5Zm-5 0h2v10H2V2Z" placeholder="LinkedIn URL" value={data.personalDetails.linkedin || ''} onChange={e => setField('linkedin', e.target.value)} />
        <FormInput name="github" icon="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.54 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82.64-.18 1.33-.27 2.01-.27.68 0 1.37.09 2.01.27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.19 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" placeholder="GitHub URL" value={data.personalDetails.github || ''} onChange={e => setField('github', e.target.value)} />
        <FormInput name="portfolio" icon="M2 2h12v2H2V2Zm0 3h12v2H2V5Zm0 3h12v2H2V8Zm0 3h12v2H2v-2Z" placeholder="Portfolio URL" value={data.personalDetails.portfolio || ''} onChange={e => setField('portfolio', e.target.value)} />
      </div>
    </StepCard>
  )
}
