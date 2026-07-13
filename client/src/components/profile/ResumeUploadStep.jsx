import React, { useRef } from 'react'
import StepCard from './StepCard'

export default function ResumeUploadStep({ resume, onFileChange }) {
  const fileInput = useRef(null)

  const hasResume = Boolean(resume)
  const resumeLabel = hasResume ? `Resume ready: ${resume}` : 'No resume selected yet. PDF only.'
  const resumeStatus = hasResume ? 'Resume selected successfully.' : 'Select a PDF resume to upload.'

  return (
    <StepCard title="Upload Resume" subtitle="Attach your latest resume to complete your profile.">
      <div className="flex flex-col items-center justify-center gap-4 p-8 border-dashed border-2 border-slate-300 rounded-3xl bg-slate-50">
        <p className="text-sm text-slate-600">Drag and drop your resume, or choose a file to upload.</p>
        <button type="button" onClick={() => fileInput.current?.click()} className="rounded-full bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 transition">
          Choose File
        </button>
        <input type="file" accept="application/pdf" className="hidden" ref={fileInput} onChange={e => onFileChange(e.target.files?.[0])} />
        <p className="text-sm text-slate-500 font-medium">{resumeStatus}</p>
        <p className="text-sm text-slate-500">{resumeLabel}</p>
      </div>
    </StepCard>
  )
}
