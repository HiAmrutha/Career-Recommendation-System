import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToasts } from '../context/ToastContext'
import profileService from '../services/profileService'
import PersonalDetailsStep from '../components/profile/PersonalDetailsStep'
import EducationStep from '../components/profile/EducationStep'
import SkillsStep from '../components/profile/SkillsStep'
import ProjectStep from '../components/profile/ProjectStep'
import ExperienceStep from '../components/profile/ExperienceStep'
import CareerGoalsStep from '../components/profile/CareerGoalsStep'
import ResumeUploadStep from '../components/profile/ResumeUploadStep'

const initialState = {
  personalDetails: {
    fullName: '',
    gender: '',
    dob: '',
    phone: '',
    email: '',
    city: '',
    state: '',
    country: '',
    linkedin: '',
    github: '',
    portfolio: '',
  },
  education: [],
  skills: [],
  interests: [],
  projects: [],
  experience: [],
  careerGoals: {
    desiredRole: '',
    domain: '',
    location: '',
    companies: '',
    objective: '',
  },
  resumeFile: null,
  resumeName: '',
}

const stepMeta = [
  { title: 'Personal', label: 'Personal Details' },
  { title: 'Education', label: 'Education' },
  { title: 'Skills', label: 'Skills & Interests' },
  { title: 'Projects', label: 'Projects' },
  { title: 'Experience', label: 'Experience' },
  { title: 'Goals', label: 'Career Goals' },
  { title: 'Resume', label: 'Upload Resume' },
]

const activityStorageKey = user => `career-dashboard-activity:${user?.id || user?.email || 'guest'}`

const hasValue = value => {
  if (Array.isArray(value)) return value.length > 0
  if (value && typeof value === 'object') return Object.values(value).some(item => hasValue(item))
  return Boolean(String(value || '').trim())
}

const recordDashboardActivity = (user, label) => {
  const key = activityStorageKey(user)
  const existing = JSON.parse(localStorage.getItem(key) || '[]')
  const next = [{ label, timestamp: new Date().toISOString() }, ...existing].slice(0, 20)
  localStorage.setItem(key, JSON.stringify(next))
}

export default function ProfileWizard() {
  const navigate = useNavigate()
  const { user, profile, setProfile, login } = useAuth()
  const { push } = useToasts()

  const [form, setForm] = useState(initialState)
  const [currentStep, setCurrentStep] = useState(0)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!profile) {
      profileService.getProfile()
        .then(res => {
          if (res.data.profile) {
            setProfile(res.data.profile)
          }
        })
        .catch(err => {
          console.error('Profile load error:', err.response?.data || err.message)
        })
    }
  }, [profile, setProfile])

  useEffect(() => {
    if (profile) {
      setForm({
        personalDetails: profile.personalDetails || initialState.personalDetails,
        education: profile.education || [],
        skills: profile.skills || [],
        interests: profile.interests || [],
        projects: (profile.projects || []).map(item => ({
          title: item.title || '',
          description: item.description || '',
          githubLink: item.githubLink || item.liveDemoLink || '',
        })),
        experience: (profile.experience || []).map(item => ({
          role: item.role || '',
          company: item.company || '',
          duration: item.duration || '',
          description: item.description || '',
        })),
        careerGoals: {
          desiredRole: profile.careerGoals?.desiredRole || '',
          domain: profile.careerGoals?.domain || '',
          location: profile.careerGoals?.location || '',
          companies: profile.careerGoals?.companies || '',
          objective: profile.careerGoals?.objective || '',
        },
        resumeFile: null,
        resumeName: profile.resume?.filename || '',
      })
    }
  }, [profile])

  const currentCard = useMemo(() => {
    switch (currentStep) {
      case 0:
        return <PersonalDetailsStep data={form} onChange={personalDetails => setForm(prev => ({ ...prev, personalDetails }))} />
      case 1:
        return <EducationStep education={form.education} onChange={education => setForm(prev => ({ ...prev, education }))} />
      case 2:
        return <SkillsStep skills={form.skills} interests={form.interests} onSkillsChange={skills => setForm(prev => ({ ...prev, skills }))} onInterestsChange={interests => setForm(prev => ({ ...prev, interests }))} />
      case 3:
        return <ProjectStep projects={form.projects} onChange={projects => setForm(prev => ({ ...prev, projects }))} />
      case 4:
        return <ExperienceStep experience={form.experience} onChange={experience => setForm(prev => ({ ...prev, experience }))} />
      case 5:
        return <CareerGoalsStep data={form.careerGoals} onChange={careerGoals => setForm(prev => ({ ...prev, careerGoals }))} />
      case 6:
        return <ResumeUploadStep resume={form.resumeName} onFileChange={file => setForm(prev => ({ ...prev, resumeFile: file, resumeName: file?.name || prev.resumeName }))} />
      default:
        return null
    }
  }, [currentStep, form])

  const saveProfile = async () => {
    setSaving(true)
    try {
      const payload = {
        personalDetails: form.personalDetails,
        education: form.education,
        skills: form.skills,
        interests: form.interests,
        projects: form.projects,
        experience: form.experience,
        careerGoals: form.careerGoals,
      }
      const saveResponse = await profileService.saveProfile(payload)
      let profileResult = saveResponse.data.profile
      if (form.resumeFile) {
        const formData = new FormData()
        formData.append('resume', form.resumeFile)
        const resumeResponse = await profileService.uploadResume(formData)
        profileResult = resumeResponse.data.profile
        if (resumeResponse.data.profileCompleted) {
          const updatedUser = { ...user, profileCompleted: resumeResponse.data.profileCompleted }
          login(localStorage.getItem('token'), updatedUser)
        }
      }
      if (saveResponse.data.profileCompleted) {
        const updatedUser = { ...user, profileCompleted: saveResponse.data.profileCompleted }
        login(localStorage.getItem('token'), updatedUser)
      }
      if (profileResult) {
        setProfile(profileResult)
      }
      const activityLabels = ['Updated profile']
      if (form.skills.length > (profile?.skills?.length || 0)) activityLabels.push('Added skills')
      if (form.projects.length > (profile?.projects?.length || 0)) activityLabels.push('Added a project')
      if (form.resumeFile) activityLabels.push('Uploaded resume')
      if (hasValue(form.careerGoals) && JSON.stringify(form.careerGoals) !== JSON.stringify(profile?.careerGoals || initialState.careerGoals)) {
        activityLabels.push('Changed career goals')
      }
      activityLabels.forEach(label => recordDashboardActivity(user, label))
      push({ message: 'Profile saved successfully.', type: 'success' })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      console.error('Save error:', err.response?.data || err.message)
      const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Unable to save profile. Please try again.'
      push({ message: errorMsg, type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const stepProgress = Math.round(((currentStep + 1) / stepMeta.length) * 100)

  return (
    <div className="min-h-screen container mx-auto px-4 py-8">
      <div className="rounded-[2rem] bg-gradient-to-br from-violet-100 via-fuchsia-50 to-sky-100 p-4 md:p-6 shadow-inner">
        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        <aside className="bg-gradient-to-b from-violet-500 via-violet-600 to-indigo-600 rounded-3xl border-0 p-6 shadow-lg text-white h-fit sticky top-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Profile Setup</h2>
            <p className="text-violet-100 mt-2 text-sm">Complete your profile to unlock the dashboard.</p>
          </div>
          <div className="rounded-full bg-white/20 overflow-hidden h-3 mb-6 backdrop-blur">
            <div className="h-3 bg-gradient-to-r from-fuchsia-300 to-violet-300" style={{ width: `${stepProgress}%` }} />
          </div>
          <p className="text-sm text-violet-100 mb-6 uppercase tracking-widest">Step {currentStep + 1} of {stepMeta.length}</p>
          <nav className="space-y-3">
            {stepMeta.map((step, index) => (
              <button
                type="button"
                key={step.title}
                onClick={() => setCurrentStep(index)}
                className={`w-full text-left rounded-2xl px-4 py-3 transition font-medium ${index === currentStep ? 'bg-white/90 text-violet-700 shadow-lg' : 'bg-white/15 text-white hover:bg-white/20 backdrop-blur'}`}>
                <div className="text-sm font-semibold">{step.label}</div>
                <div className="text-xs text-violet-100/80 mt-0.5">{step.title}</div>
              </button>
            ))}
          </nav>
        </aside>

        <section className="space-y-6">
          <div className="bg-gradient-to-br from-white to-indigo-50 rounded-3xl border border-indigo-100 p-6 shadow-lg">
            {currentCard}
          </div>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex gap-3">
              <button type="button" disabled={currentStep === 0} onClick={() => setCurrentStep(step => Math.max(step - 1, 0))} className="rounded-2xl border-2 border-slate-300 px-5 py-2 text-slate-700 hover:bg-slate-100 hover:border-slate-400 transition disabled:opacity-50 font-medium">
                ← Back
              </button>
              <button type="button" disabled={currentStep === stepMeta.length - 1} onClick={() => setCurrentStep(step => Math.min(step + 1, stepMeta.length - 1))} className="rounded-2xl bg-gradient-to-r from-slate-700 to-slate-900 px-5 py-2 text-white hover:shadow-lg hover:-translate-y-0.5 transition disabled:opacity-50 font-medium">
                Continue →
              </button>
            </div>
            <button type="button" onClick={saveProfile} disabled={saving} className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-white hover:shadow-lg hover:-translate-y-0.5 transition disabled:opacity-50 font-semibold">
              {saving ? 'Saving…' : currentStep === stepMeta.length - 1 ? '✓ Save and Finish' : 'Save Progress'}
            </button>
          </div>
        </section>
        </div>
      </div>
    </div>
  )
}
