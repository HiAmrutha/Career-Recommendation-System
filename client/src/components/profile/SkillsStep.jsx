import React from 'react'
import StepCard from './StepCard'
import SkillChips from './SkillChips'

const skillOptions = [
  'Python','Java','C++','SQL','HTML','CSS','JavaScript','React','Node','MongoDB','Machine Learning','Deep Learning','Cloud','AWS','Power BI','Git','GitHub','Docker','Linux'
]
const interestOptions = [
  'Artificial Intelligence','Web Development','Data Science','Cloud Computing','Cyber Security','Android','Blockchain','IoT','Competitive Programming'
]

export default function SkillsStep({ skills, interests, onSkillsChange, onInterestsChange }) {
  const toggleSkill = name => {
    const existing = skills.find(skill => skill.name === name)
    if (existing) {
      onSkillsChange(skills.filter(skill => skill.name !== name))
    } else {
      onSkillsChange([...skills, { name, level: 'Beginner' }])
    }
  }

  const updateLevel = (name, level) => {
    onSkillsChange(skills.map(skill => skill.name === name ? { ...skill, level } : skill))
  }

  const toggleInterest = interest => {
    if (interests.includes(interest)) {
      onInterestsChange(interests.filter(item => item !== interest))
    } else {
      onInterestsChange([...interests, interest])
    }
  }

  return (
    <StepCard title="Skills & Interests" subtitle="Select skills and interests to personalize your career profile.">
      <div>
        <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-[0.2em] mb-3">Skills</h4>
        <SkillChips skills={skillOptions} selectedSkills={skills} onToggle={toggleSkill} onLevelChange={updateLevel} />
      </div>
      <div>
        <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-[0.2em] mb-3">Interests</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {interestOptions.map(interest => {
            const active = interests.includes(interest)
            return (
              <button key={interest} type="button" onClick={() => toggleInterest(interest)} className={`rounded-full px-4 py-2 text-sm transition ${active ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                {interest}
              </button>
            )
          })}
        </div>
      </div>
    </StepCard>
  )
}
