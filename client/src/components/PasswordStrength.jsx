import React from 'react'

function scorePassword(pw){
  let score = 0
  if (!pw) return 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (pw.length >= 12) score++
  return Math.min(score, 4)
}

export default function PasswordStrength({ password }){
  const score = scorePassword(password)
  const percent = (score / 4) * 100
  const color = score <= 1 ? 'bg-red-500' : score === 2 ? 'bg-yellow-400' : score === 3 ? 'bg-emerald-500' : 'bg-teal-500'
  return (
    <div className="mt-2">
      <div className="h-2 w-full bg-slate-100 rounded overflow-hidden">
        <div className={`h-2 ${color}`} style={{ width: `${percent}%` }} />
      </div>
      <div className="text-xs text-slate-500 mt-1">Password strength: {['Very Weak','Weak','Fair','Good','Strong'][score]}</div>
    </div>
  )
}
