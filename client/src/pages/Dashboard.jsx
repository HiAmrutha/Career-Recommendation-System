import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import analysisService from '../services/analysisService'
import profileService from '../services/profileService'

const sidebarItems = [
  'Dashboard',
  'Career Intelligence',
  'Skill Analysis',
  'Learning Path',
  'Resume Analyzer',
  'Mock Interview',
  'Job Recommendations',
  'Placement Drives',
  'Assessments',
  'Certificates',
  'Settings',
]

const cardBase = 'rounded-3xl bg-white/90 p-6 shadow-lg border'

function DashboardCard({ children, className = 'border-indigo-100 shadow-indigo-100/50' }) {
  return <div className={`${cardBase} ${className}`}>{children}</div>
}

function SectionHeading({ eyebrow, title, accent = 'text-indigo-600' }) {
  return (
    <div>
      <p className={`text-sm uppercase tracking-[0.18em] ${accent}`}>{eyebrow}</p>
      {title && <h3 className="mt-2 text-xl font-semibold text-slate-900">{title}</h3>}
    </div>
  )
}

function MiniStat({ label, value, tone = 'indigo' }) {
  const tones = {
    indigo: 'border-indigo-100 bg-indigo-50 text-indigo-700',
    cyan: 'border-cyan-100 bg-cyan-50 text-cyan-700',
    emerald: 'border-emerald-100 bg-emerald-50 text-emerald-700',
    violet: 'border-violet-100 bg-violet-50 text-violet-700',
  }

  return (
    <div className={`rounded-3xl border p-5 shadow-sm ${tones[tone] || tones.indigo}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  )
}

function ProgressBar({ value, tone = 'from-cyan-500 to-indigo-500' }) {
  return (
    <div className="h-2 rounded-full bg-white overflow-hidden">
      <div className={`h-2 rounded-full bg-gradient-to-r ${tone}`} style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }} />
    </div>
  )
}

const activityStorageKey = user => `career-dashboard-activity:${user?.id || user?.email || 'guest'}`

const hasValue = value => {
  if (Array.isArray(value)) return value.length > 0
  if (value && typeof value === 'object') return Object.values(value).some(item => hasValue(item))
  return Boolean(String(value || '').trim())
}

const normalizeSkill = skill => skill.toString().toLowerCase().replace(/[^a-z0-9+#]/g, '')

const skillAliases = {
  node: 'nodejs',
  nodejs: 'nodejs',
  express: 'expressjs',
  expressjs: 'expressjs',
  javascript: 'javascript',
  js: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  restapi: 'restapis',
  restapis: 'restapis',
  scikitlearn: 'scikitlearn',
  sklearn: 'scikitlearn',
  powerbi: 'powerbi',
  cplusplus: 'c++',
  cpp: 'c++',
  tailwind: 'tailwindcss',
  tailwindcss: 'tailwindcss',
  reactnative: 'reactnative',
  react: 'react',
}

const normalizeComparableSkill = skill => {
  const normalized = normalizeSkill(skill)
  return skillAliases[normalized] || normalized
}

const getSkillNames = profile => (profile?.skills || []).map(skill => normalizeComparableSkill(skill.name || skill))

const hasSkill = (profile, skill) => getSkillNames(profile).includes(normalizeComparableSkill(skill))

const getCareerGoal = profile => {
  const goals = profile?.careerGoals || {}
  return `${goals.desiredRole || ''} ${goals.domain || ''}`.trim()
}

const getProfileSections = profile => [
  { label: 'Personal Details', key: 'personalDetails', done: hasValue(profile?.personalDetails) },
  { label: 'Education', key: 'education', done: hasValue(profile?.education) },
  { label: 'Skills', key: 'skills', done: hasValue(profile?.skills) },
  { label: 'Projects', key: 'projects', done: hasValue(profile?.projects) },
  { label: 'Experience', key: 'experience', done: hasValue(profile?.experience) },
  { label: 'Career Goals', key: 'careerGoals', done: hasValue(profile?.careerGoals) },
  { label: 'Resume', key: 'resume', done: hasValue(profile?.resume?.path || profile?.resume?.filename) },
]

const calculateReadiness = profile => {
  const sections = getProfileSections(profile).reduce((acc, item) => ({ ...acc, [item.key]: item.done }), {})
  const score = [
    sections.personalDetails ? 15 : 0,
    sections.education ? 15 : 0,
    sections.skills ? 25 : 0,
    sections.projects ? 15 : 0,
    sections.experience ? 10 : 0,
    sections.careerGoals ? 10 : 0,
    sections.resume ? 10 : 0,
  ].reduce((total, value) => total + value, 0)

  return score
}

const getReadinessStatus = score => {
  if (score >= 85) return 'Excellent'
  if (score >= 60) return 'Good'
  return 'Needs Improvement'
}

const careerSkillMap = [
  { role: 'Machine Learning Engineer', match: ['machine learning engineer', 'machine learning', 'ml engineer', 'ml'], skills: ['Python', 'SQL', 'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'Git', 'Docker'] },
  { role: 'AI Engineer', match: ['ai engineer', 'artificial intelligence engineer', 'artificial intelligence', 'ai'], skills: ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'NLP', 'Git'] },
  { role: 'Data Scientist', match: ['data scientist', 'data science'], skills: ['Python', 'SQL', 'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'Power BI'] },
  { role: 'Data Analyst', match: ['data analyst', 'analytics analyst', 'analytics'], skills: ['SQL', 'Excel', 'Power BI', 'Python', 'Pandas', 'Statistics', 'Tableau'] },
  { role: 'Software Engineer', match: ['software engineer', 'software developer'], skills: ['C++', 'Java', 'Python', 'SQL', 'Git', 'REST APIs', 'Docker'] },
  { role: 'Frontend Developer', match: ['frontend developer', 'frontend', 'front end', 'ui developer'], skills: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Git'] },
  { role: 'Backend Developer', match: ['backend developer', 'backend', 'back end', 'api developer'], skills: ['Node.js', 'Express.js', 'MongoDB', 'SQL', 'REST APIs', 'Docker'] },
  { role: 'Full Stack Developer', match: ['full stack developer', 'fullstack developer', 'full stack', 'fullstack'], skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Git'] },
  { role: 'DevOps Engineer', match: ['devops engineer', 'devops'], skills: ['Linux', 'Git', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform'] },
  { role: 'Cloud Engineer', match: ['cloud engineer', 'cloud'], skills: ['AWS', 'Linux', 'Docker', 'Kubernetes', 'Terraform'] },
  { role: 'Cyber Security Engineer', match: ['cyber security engineer', 'cybersecurity engineer', 'cyber security', 'cybersecurity', 'security engineer'], skills: ['Linux', 'Networking', 'Python', 'Security Fundamentals', 'SIEM', 'Ethical Hacking', 'Cloud Security'] },
  { role: 'Mobile App Developer', match: ['mobile app developer', 'mobile developer', 'android developer', 'ios developer', 'mobile app'], skills: ['JavaScript', 'React Native', 'Android', 'Kotlin', 'Flutter', 'REST APIs', 'Git'] },
]

const tokenize = value => value.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean)

const getCareerSkillMatch = profile => {
  const goal = getCareerGoal(profile).toLowerCase()
  const profileText = `${goal} ${(profile?.interests || []).join(' ')} ${(profile?.skills || []).map(skill => skill.name || skill).join(' ')}`.toLowerCase()
  const goalTokens = tokenize(profileText)

  const scored = careerSkillMap.map(item => {
    const exactScore = item.match.some(keyword => goal.includes(keyword)) ? 100 : 0
    const keywordScore = item.match.reduce((score, keyword) => {
      const keywordTokens = tokenize(keyword)
      const matches = keywordTokens.filter(token => goalTokens.includes(token)).length
      return Math.max(score, matches * 10)
    }, 0)
    return { ...item, score: exactScore + keywordScore }
  })

  return scored.sort((a, b) => b.score - a.score)[0] || careerSkillMap[0]
}

const getRequiredSkillsForGoal = profile => {
  return getCareerSkillMatch(profile).skills
}

const getRecommendedSkills = profile => {
  const existingSkills = getSkillNames(profile)
  return getRequiredSkillsForGoal(profile).filter(skill => !existingSkills.includes(normalizeComparableSkill(skill)))
}

const getAIInsights = profile => {
  if (!profile) return ['Add your profile details to generate AI insights.']

  const insights = []
  if (!hasValue(profile.resume?.path || profile.resume?.filename)) insights.push('Upload your resume to unlock ATS analysis.')
  if (!hasValue(profile.projects)) insights.push('Add projects to strengthen your profile.')
  if (!hasValue(profile.experience)) insights.push('Add experience or internships to improve your readiness score.')
  getRecommendedSkills(profile).forEach(skill => {
    insights.push(`Learn ${skill} to improve your ${getCareerGoal(profile)} match.`)
  })

  return insights.length ? insights.slice(0, 5) : ['All required profile sections and tracked career skills are currently covered.']
}

const getImprovementSuggestion = profile => {
  const priority = getNextRecommendedStep(profile)
  if (priority.action !== 'Profile Complete') return priority.reason
  const missingSkills = getRecommendedSkills(profile)
  if (missingSkills.length) return `Learn ${missingSkills[0]} to improve your selected career match.`
  return 'Keep your resume and projects updated with recent achievements.'
}

const getNextRecommendedStep = profile => {
  if (!profile) {
    return {
      action: 'Complete Profile',
      reason: 'Profile details are required before career intelligence can personalize your dashboard.',
    }
  }
  if (!hasValue(profile.resume?.path || profile.resume?.filename)) {
    return {
      action: 'Upload Resume',
      reason: 'Resume analysis is unavailable until a resume is uploaded.',
    }
  }
  if (!hasValue(profile.projects)) {
    return {
      action: 'Add Projects',
      reason: 'Projects improve career matching.',
    }
  }
  if (!hasValue(profile.experience)) {
    return {
      action: 'Add Experience',
      reason: 'Experience increases readiness.',
    }
  }
  const missingSkills = getRecommendedSkills(profile)
  if (missingSkills.length) {
    return {
      action: `Learn ${missingSkills[0]}`,
      reason: `${missingSkills[0]} is required for your selected career goal.`,
    }
  }
  return {
    action: 'Profile Complete',
    reason: 'Excellent! Your profile is complete.',
  }
}

const careerTips = [
  '"The future depends on what you do today."',
  '"Small progress every week compounds into career momentum."',
  '"Your skills become stronger when your projects prove them."',
  '"Clarity in your goals makes recommendations sharper."',
]

const formatActivityTime = timestamp => {
  const diffMs = Date.now() - new Date(timestamp).getTime()
  const minutes = Math.max(1, Math.round(diffMs / 60000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hours ago`
  return 'Earlier'
}

export default function Dashboard(){
  const navigate = useNavigate()
  const { user, profile, setProfile } = useAuth()
  const [analysis, setAnalysis] = useState(null)
  const [activities, setActivities] = useState([])
  const profileName = user?.fullName || user?.name || 'Candidate'

  useEffect(() => {
    analysisService.getDashboardAnalysis()
      .then(res => setAnalysis(res.data))
      .catch(err => {
        console.error('Analysis load error', err)
      })
  }, [])

  useEffect(() => {
    profileService.getProfile()
      .then(res => {
        setProfile(res.data.profile || null)
      })
      .catch(err => console.error('Profile load error', err))
  }, [setProfile])

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(activityStorageKey(user)) || '[]')
    setActivities(stored)
  }, [user])

  const completion = analysis?.profileCompletion ?? 0
  const resumeUploaded = hasValue(profile?.resume?.path || profile?.resume?.filename)
  const skillsCount = profile?.skills?.length ?? 0
  const projectsCount = profile?.projects?.length ?? 0
  const careerScore = analysis?.profileStrength?.score ?? 0
  const matchText = analysis?.profileStrength?.label ? analysis.profileStrength.label : 'Good'
  const topCareerMatch = analysis?.careerMatches?.[0]
  const readiness = calculateReadiness(profile)
  const readinessStatus = getReadinessStatus(readiness)
  const completedSections = getProfileSections(profile)
  const aiInsights = getAIInsights(profile)
  const recommendedSkills = getRecommendedSkills(profile)
  const matchedCareer = getCareerSkillMatch(profile)
  const readinessSuggestion = getImprovementSuggestion(profile)
  const nextRecommendedStep = getNextRecommendedStep(profile)
  const certificatesCount = profile?.certificates?.length ?? 0
  const careerMatchesCount = (analysis?.careerMatches || []).filter(match => match.matchPercentage >= 70).length
  const quote = useMemo(() => careerTips[Math.floor(Math.random() * careerTips.length)], [])
  const recentActivity = activities.length
    ? activities.slice(0, 5).map(item => ({ label: item.label, time: formatActivityTime(item.timestamp) }))
    : [{ label: 'No recent activity yet', time: 'Start now' }]
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-sky-50 to-violet-50 text-slate-800">
      <div className="max-w-[1600px] mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          <aside className="hidden lg:block bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 text-white rounded-3xl shadow-xl overflow-hidden">
            <div className="px-6 py-8 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-lg font-bold shadow-lg shadow-cyan-500/20">AI</div>
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-cyan-200">CareerInfinity</p>
                  <p className="text-xl font-semibold">AI Powered</p>
                </div>
              </div>
            </div>
            <nav className="px-4 py-6 space-y-2">
              {sidebarItems.map(item => (
                <button key={item} className={`w-full text-left rounded-3xl px-4 py-3 text-sm font-medium transition ${item === 'Dashboard' ? 'bg-white/15 text-white shadow-inner' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
                  {item}
                </button>
              ))}
            </nav>
            <div className="mt-auto p-6 bg-white/10 text-slate-300">
              <p className="text-sm font-semibold text-white mb-2">Upgrade to Premium</p>
              <p className="text-xs leading-relaxed text-slate-300">Unlock advanced AI insights, premium courses and more opportunities.</p>
              <button className="mt-4 w-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white hover:opacity-90">Upgrade Now</button>
            </div>
          </aside>

          <main>
            <div className="rounded-3xl bg-white/90 p-6 shadow-lg shadow-indigo-100/60 border border-white">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-semibold">Welcome back, {profileName.split(' ')[0] || 'Ananya'}! 👋</h1>
                  <p className="text-slate-500 mt-2">Track your progress and achieve your dream career.</p>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="inline-flex items-center gap-3 rounded-full bg-emerald-50 px-4 py-2 text-emerald-700 ring-1 ring-emerald-100">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Live status • Phase 1
                  </div>
                  <button type="button" onClick={() => navigate('/profile-wizard')} className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:shadow-md transition">
                    Edit Profile
                  </button>
                </div>
              </div>

              <div className="mt-6 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
                <div className="rounded-3xl border border-cyan-100 bg-gradient-to-br from-cyan-50 to-white p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.18em] text-cyan-600">Career Match Score</p>
                      <h2 className="mt-3 text-5xl font-bold text-slate-900">{careerScore}%</h2>
                      <p className="mt-3 text-slate-600">{matchText}. Your profile matches strongly with your selected career path and skills.</p>
                    </div>
                    <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-500 to-indigo-500 text-white text-xl font-bold shadow-lg shadow-cyan-500/20">{careerScore}%</div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-indigo-100 bg-indigo-50 p-5 shadow-sm">
                    <p className="text-sm text-indigo-600">Profile Strength</p>
                    <p className="mt-3 text-2xl font-semibold text-slate-900">{completion}%</p>
                  </div>
                  <div className="rounded-3xl border border-violet-100 bg-violet-50 p-5 shadow-sm">
                    <p className="text-sm text-violet-600">Resume Status</p>
                    <p className="mt-3 text-2xl font-semibold text-slate-900">{resumeUploaded ? 'Uploaded' : 'Not Uploaded'}</p>
                  </div>
                  <div className="rounded-3xl border border-cyan-100 bg-cyan-50 p-5 shadow-sm">
                    <p className="text-sm text-cyan-700">Skills Learned</p>
                    <p className="mt-3 text-2xl font-semibold text-slate-900">{skillsCount}</p>
                  </div>
                  <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-5 shadow-sm">
                    <p className="text-sm text-emerald-700">Projects</p>
                    <p className="mt-3 text-2xl font-semibold text-slate-900">{projectsCount}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 xl:grid-cols-3">
              <div className="rounded-3xl bg-white/90 p-6 shadow-lg shadow-indigo-100/50 border border-indigo-100">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-indigo-500">Recommended Career Paths</p>
                    <h3 className="mt-3 text-xl font-semibold text-slate-900">Based on your skills, interests & goals</h3>
                  </div>
                  <button className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">View All</button>
                </div>
                <div className="mt-4 rounded-3xl border border-cyan-100 bg-gradient-to-br from-cyan-50 to-indigo-50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-cyan-600">Top Career Match</p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{topCareerMatch?.title || 'No match available'}</p>
                      <p className="mt-1 text-sm text-slate-500">{topCareerMatch ? `${topCareerMatch.matchedSkills.length} matched skills` : 'Add skills to generate a match'}</p>
                    </div>
                    <div className="rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 px-3 py-1 text-xs font-semibold text-white">{topCareerMatch ? `${topCareerMatch.matchPercentage}%` : '0%'}</div>
                  </div>
                  {topCareerMatch ? (
                    <div className="mt-4 grid gap-3 text-slate-600">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Matched</p>
                        <p className="mt-1 text-sm">{topCareerMatch.matchedSkills.join(', ') || 'None'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Missing</p>
                        <p className="mt-1 text-sm">{topCareerMatch.missingSkills.join(', ') || 'None'}</p>
                      </div>
                    </div>
                  ) : null}
                </div>
                <div className="mt-6 space-y-4">
                  {(analysis?.careerMatches || []).map(match => (
                    <div key={match.title} className="rounded-3xl border border-indigo-100 bg-indigo-50/50 p-4 hover:border-indigo-300 transition">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">{match.title}</p>
                          <p className="text-xs text-slate-500 mt-1">Match {match.matchPercentage}%</p>
                        </div>
                        <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">Top Fit</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white/90 p-6 shadow-lg shadow-cyan-100/50 border border-cyan-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-cyan-600">Skill Progress</p>
                    <h3 className="mt-2 text-xl font-semibold text-slate-900">Overall Progress</h3>
                  </div>
                  <button className="rounded-full bg-cyan-50 px-4 py-2 text-sm font-medium text-cyan-700">View analysis</button>
                </div>
                <div className="mt-6 space-y-4">
                  {(analysis?.skillProgress || []).map(skill => (
                    <div key={skill.name}>
                      <div className="flex justify-between text-sm text-slate-600">
                        <span>{skill.name}</span>
                        <span>{skill.percentage}%</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-cyan-50 overflow-hidden">
                        <div className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500" style={{ width: `${skill.percentage}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white/90 p-6 shadow-lg shadow-violet-100/50 border border-violet-100">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-violet-600">Resume Score</p>
                    <h3 className="mt-2 text-xl font-semibold text-slate-900">{resumeUploaded ? 'Strong Resume Profile' : 'Resume Needs Attention'}</h3>
                    <p className="mt-3 text-sm text-slate-500 leading-6">{resumeUploaded ? 'Your resume is ready for recruiter visibility and stronger shortlisting chances.' : 'Upload your resume to unlock recruiter-friendly insights and improve matching.'}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-xl font-bold text-violet-700">
                    {resumeUploaded ? '✓' : '!'}
                  </div>
                </div>
                <div className="mt-6 rounded-2xl bg-violet-50/70 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Current readiness</span>
                    <span className="font-semibold text-violet-700">{resumeUploaded ? 'Ready to share' : 'Pending upload'}</span>
                  </div>
                </div>
                <button onClick={() => navigate('/profile-wizard')} className="mt-6 w-full rounded-full bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 shadow-sm transition hover:bg-violet-100 hover:shadow-md">{resumeUploaded ? 'Review Resume' : 'Upload Resume'}</button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/90 p-6 shadow-lg shadow-emerald-100/50 border border-emerald-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-emerald-600">Recommended Placement Drives</p>
                    <h3 className="mt-2 text-xl font-semibold text-slate-900">Opportunities Based on Your Goal</h3>
                  </div>
                  <button className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">View All</button>
                </div>
                <div className="mt-6 space-y-4">
                  {(analysis?.placementRecommendations || []).map(item => (
                    <div key={`${item.company}-${item.role}`} className="rounded-3xl border border-emerald-100 bg-emerald-50/50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">{item.company}</p>
                          <p className="text-sm text-slate-500 mt-1">{item.role}</p>
                        </div>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">{item.location}</span>
                      </div>
                      <p className="text-sm text-slate-500 mt-3">{item.date}</p>
                    </div>
                  ))}
                  {analysis?.placementRecommendations?.length === 0 && (
                    <p className="text-sm text-slate-500">Complete skills and career goals to get placement suggestions.</p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl bg-white/90 p-6 shadow-lg shadow-cyan-100/50 border border-cyan-100">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-cyan-600">Continue Learning</p>
                    <h3 className="mt-2 text-xl font-semibold text-slate-900">{analysis?.learningRecommendation?.title || 'Build your next skill'}</h3>
                    <p className="mt-3 text-sm text-slate-500 leading-6">{analysis?.learningRecommendation?.description || 'Add more skills and projects to receive a tailored learning path.'}</p>
                  </div>
                  <div className="rounded-2xl bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-700">AI Pick</div>
                </div>
                <div className="mt-6 rounded-2xl bg-cyan-50/70 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Learning progress</span>
                    <span className="font-semibold text-cyan-700">{analysis?.learningRecommendation?.progress ?? 0}%</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-white">
                    <div className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500" style={{ width: `${analysis?.learningRecommendation?.progress ?? 0}%` }} />
                  </div>
                </div>
                <button onClick={() => {
                  analysisService.getDashboardAnalysis()
                    .then(res => setAnalysis(res.data))
                    .catch(err => console.error('Re-analysis failed', err))
                }} className="mt-6 w-full rounded-full bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-700 shadow-sm transition hover:bg-cyan-100 hover:shadow-md">Continue Learning</button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
              <DashboardCard className="border-indigo-100 shadow-indigo-100/50">
                <div className="flex items-start justify-between gap-4">
                  <SectionHeading eyebrow="AI Insights" title="Personalized Suggestions" accent="text-indigo-600" />
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-sm font-bold text-indigo-700">AI</div>
                </div>
                <div className="mt-5 space-y-3">
                  {aiInsights.map((item, index) => (
                    <div key={item} className="flex gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
                      <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-indigo-700 shadow-sm">{index + 1}</span>
                      <p className="text-sm leading-6 text-slate-600">{item}</p>
                    </div>
                  ))}
                </div>
              </DashboardCard>

              <DashboardCard className="border-cyan-100 shadow-cyan-100/50">
                <SectionHeading eyebrow="Recent Activity" title="Latest Updates" accent="text-cyan-600" />
                <div className="mt-5 space-y-3">
                  {recentActivity.map(item => (
                    <div key={item.label} className="flex items-center justify-between gap-4 rounded-2xl border border-cyan-100 bg-cyan-50/50 p-4">
                      <p className="text-sm font-medium text-slate-800">{item.label}</p>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-cyan-700 shadow-sm">{item.time}</span>
                    </div>
                  ))}
                </div>
              </DashboardCard>
            </div>

            <div className="mt-6 grid gap-4 xl:grid-cols-3">
              <DashboardCard className="border-violet-100 shadow-violet-100/50">
                <SectionHeading eyebrow="Quick Actions" title="Next Steps" accent="text-violet-600" />
                <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  <button type="button" onClick={() => navigate('/profile-wizard')} className="rounded-full bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 shadow-sm transition hover:bg-violet-100">Edit Profile</button>
                  <button type="button" onClick={() => navigate('/profile-wizard')} className="rounded-full bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-700 shadow-sm transition hover:bg-cyan-100">Upload Resume</button>
                  <button type="button" disabled className="rounded-full bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400">Start Assessment</button>
                  <button type="button" disabled className="rounded-full bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400">View Placement Drives</button>
                </div>
              </DashboardCard>

              <DashboardCard className="border-emerald-100 shadow-emerald-100/50">
                <SectionHeading eyebrow="Career Readiness" title={`${readiness}%`} accent="text-emerald-600" />
                <div className="mt-5 rounded-2xl bg-emerald-50/70 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Status</span>
                    <span className="font-semibold text-emerald-700">{readinessStatus}</span>
                  </div>
                  <div className="mt-4">
                    <ProgressBar value={readiness} tone="from-emerald-500 to-cyan-500" />
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-500">{readinessSuggestion}</p>
              </DashboardCard>

              <DashboardCard className="border-indigo-100 shadow-indigo-100/50">
                <SectionHeading eyebrow="Next Recommended Step" title={nextRecommendedStep.action} accent="text-indigo-600" />
                <div className="mt-5 rounded-2xl bg-indigo-50/70 p-4">
                  <p className="text-sm leading-6 text-slate-600">{nextRecommendedStep.reason}</p>
                </div>
                <button type="button" onClick={() => navigate('/profile-wizard')} className="mt-6 w-full rounded-full bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-100">Open Profile</button>
              </DashboardCard>
            </div>

            <div className="mt-6">
              <DashboardCard className="border-cyan-100 shadow-cyan-100/50">
                <SectionHeading eyebrow="Profile Completion" title="Breakdown" accent="text-cyan-600" />
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Completed</p>
                    <div className="mt-3 space-y-2">
                      {completedSections.filter(item => item.done).map(item => (
                        <div key={item.label} className="flex items-center gap-2 text-sm text-slate-600">
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                          {item.label}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Pending</p>
                    <div className="mt-3 space-y-2">
                      {completedSections.filter(item => !item.done).map(item => (
                        <div key={item.label} className="flex items-center gap-2 text-sm text-slate-600">
                          <span className="h-2.5 w-2.5 rounded-full border border-slate-300 bg-white" />
                          {item.label}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </DashboardCard>
            </div>

            <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_1fr]">
              <DashboardCard className="border-emerald-100 shadow-emerald-100/50">
                <SectionHeading eyebrow="Recommended Skills" title="Based on Your Career Goal" accent="text-emerald-600" />
                <div className="mt-5 flex flex-wrap gap-3">
                  {recommendedSkills.length ? recommendedSkills.map(skill => (
                    <span key={skill} className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm">{skill}</span>
                  )) : <p className="text-sm text-slate-500">All required skills for {matchedCareer.role} are already selected.</p>}
                </div>
              </DashboardCard>

              <DashboardCard className="border-indigo-100 shadow-indigo-100/50">
                <SectionHeading eyebrow="Career Tip" title="Quote of the Day" accent="text-indigo-600" />
                <p className="mt-5 text-lg font-semibold leading-8 text-slate-900">{quote}</p>
                <p className="mt-3 text-sm text-slate-500">Small, consistent profile improvements create stronger career matches over time.</p>
              </DashboardCard>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MiniStat label="Skills Added" value={skillsCount} tone="cyan" />
              <MiniStat label="Projects" value={projectsCount} tone="emerald" />
              <MiniStat label="Certificates" value={certificatesCount} tone="violet" />
              <MiniStat label="Career Matches" value={careerMatchesCount} tone="indigo" />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
