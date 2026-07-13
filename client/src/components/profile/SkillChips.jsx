import React from 'react'

export default function SkillChips({ skills, selectedSkills, onToggle, onLevelChange }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {skills.map(skill => {
          const active = selectedSkills.some(item => item.name === skill)
          return (
            <button
              key={skill}
              type="button"
              onClick={() => onToggle(skill)}
              className={`rounded-full px-4 py-2 text-sm transition ${active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
              {skill}
            </button>
          )
        })}
      </div>
      {selectedSkills.length > 0 && (
        <div className="space-y-3">
          {selectedSkills.map(skill => (
            <div key={skill.name} className="rounded-2xl border border-slate-200 p-4 bg-slate-50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="font-medium text-slate-800">{skill.name}</div>
                <select value={skill.level} onChange={e => onLevelChange(skill.name, e.target.value)} className="rounded-full border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
