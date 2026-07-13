const Profile = require('../models/Profile')
const MLRecommendationService = require('./MLRecommendationService')

class CareerAnalysisService {
  constructor(profile) {
    this.profile = profile
    this.skills = (profile.skills || []).map(skill => ({
      name: skill.name?.trim(),
      level: skill.level || 'Beginner',
    })).filter(skill => skill.name)
    this.projects = profile.projects || []
    this.experience = profile.experience || []
    this.education = profile.education || []
    this.careerGoals = profile.careerGoals || {}
  }

  static careerDatabase() {
    return [
      {
        title: 'Software Engineer',
        requiredSkills: ['JavaScript', 'React', 'Node', 'Git', 'SQL', 'HTML', 'CSS'],
      },
      {
        title: 'Frontend Developer',
        requiredSkills: ['JavaScript', 'React', 'HTML', 'CSS', 'Git', 'UI', 'Web Development'],
      },
      {
        title: 'Backend Developer',
        requiredSkills: ['Node', 'Express', 'MongoDB', 'SQL', 'Git', 'APIs', 'JavaScript'],
      },
      {
        title: 'Full Stack Developer',
        requiredSkills: ['JavaScript', 'React', 'Node', 'Git', 'SQL', 'HTML', 'CSS'],
      },
      {
        title: 'Data Analyst',
        requiredSkills: ['SQL', 'Power BI', 'Python', 'Excel', 'Tableau', 'Git', 'Statistics'],
      },
      {
        title: 'Cloud Engineer',
        requiredSkills: ['Cloud', 'AWS', 'Azure', 'DevOps', 'Docker', 'Kubernetes', 'Git'],
      },
      {
        title: 'DevOps Engineer',
        requiredSkills: ['DevOps', 'Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Git', 'Linux'],
      },
      {
        title: 'AI Engineer',
        requiredSkills: ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'SQL', 'Git', 'Cloud'],
      },
      {
        title: 'Machine Learning Engineer',
        requiredSkills: ['Python', 'Machine Learning', 'TensorFlow', 'Deep Learning', 'PyTorch', 'SQL', 'Git'],
      },
      {
        title: 'Cyber Security Engineer',
        requiredSkills: ['Security', 'Network', 'Linux', 'Penetration Testing', 'Git', 'Cloud', 'Python'],
      },
    ]
  }

  static skillLevelMap() {
    return {
      Advanced: 90,
      Intermediate: 65,
      Beginner: 35,
    }
  }

  calculateProfileCompletion() {
    let score = 0
    if (this.profile.personalDetails && this.profile.personalDetails.fullName) score += 20
    if (this.education.length) score += 20
    if (this.skills.length) score += 15
    if (this.projects.length) score += 15
    if (this.profile.isFresher || this.experience.length) score += 10
    if (this.profile.resume?.path) score += 10
    if (this.careerGoals?.desiredRole) score += 10
    return Math.min(score, 100)
  }

  calculateProfileStrength(profileCompletion) {
    const skillsCount = this.skills.length
    const projectsCount = this.projects.length
    const resumeFactor = this.profile.resume?.path ? 1 : 0
    const educationFactor = Math.min(this.education.length, 3)
    let strength = profileCompletion * 0.35
    strength += Math.min(skillsCount, 10) * 2
    strength += Math.min(projectsCount, 5) * 3
    strength += resumeFactor * 10
    strength += educationFactor * 5
    strength = Math.round(Math.min(100, strength))
    let label = 'Poor'
    if (strength >= 80) label = 'Excellent'
    else if (strength >= 60) label = 'Good'
    else if (strength >= 40) label = 'Average'
    return { score: strength, label }
  }

  calculateCareerMatches() {
    const userSkillNames = this.skills.map(skill => skill.name.toLowerCase())
    const careers = CareerAnalysisService.careerDatabase()
    const matches = careers.map(career => {
      const required = career.requiredSkills
      const matched = required.filter(req => userSkillNames.includes(req.toLowerCase()))
      const missing = required.filter(req => !userSkillNames.includes(req.toLowerCase()))
      const matchPercentage = required.length ? Math.round((matched.length / required.length) * 100) : 0
      return {
        title: career.title,
        matchedSkills: matched,
        missingSkills: missing,
        matchPercentage,
      }
    })
    return matches.sort((a, b) => b.matchPercentage - a.matchPercentage).slice(0, 5)
  }

  calculateSkillProgress() {
    return this.skills.map(skill => ({
      name: skill.name,
      level: skill.level,
      percentage: CareerAnalysisService.skillLevelMap()[skill.level] || 35,
    }))
  }

  calculateProjectAnalysis() {
    const totalProjects = this.projects.length
    const technologySet = new Set()
    this.projects.forEach(project => {
      const text = `${project.title || ''} ${project.description || ''} ${project.githubLink || ''}`.toLowerCase()
      const tokens = text.split(/[^a-zA-Z0-9]+/).filter(Boolean)
      tokens.forEach(token => technologySet.add(token))
    })
    const techDiversity = Math.min(100, Math.round((technologySet.size / 20) * 100))
    const projectStrength = Math.min(100, totalProjects * 15 + techDiversity * 0.5)
    return {
      totalProjects,
      technologyDiversity: techDiversity,
      projectStrength,
    }
  }

  calculateExperienceCount() {
    if (this.profile.isFresher) return { label: 'Fresher', count: 0 }
    return { label: `${this.experience.length} Experience`, count: this.experience.length }
  }

  calculatePlacementRecommendations() {
    const baseLocation = this.careerGoals.location || 'Remote'
    const topMatches = this.calculateCareerMatches().slice(0, 3)
    const today = new Date()
    return topMatches.map((match, index) => {
      const date = new Date(today.getTime() + (index + 1) * 7 * 24 * 60 * 60 * 1000)
      return {
        company: `${match.title} Innovations`,
        role: `${match.title} Trainee`,
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        location: baseLocation,
      }
    })
  }

  calculateLearningRecommendation() {
    const topMatch = this.calculateCareerMatches()[0]
    const nextSkill = topMatch?.missingSkills?.[0] || this.skills[0]?.name || 'industry skills'
    const careerTitle = topMatch?.title || 'your target career'
    return {
      title: `Learn ${nextSkill}`,
      description: `Strengthen your readiness for ${careerTitle} by building proficiency in ${nextSkill}.`,
      progress: Math.min(100, Math.round((this.skills.length / 10) * 100)),
    }
  }

  getResumeStatus() {
    return this.profile.resume?.path ? 'Uploaded' : 'Not Uploaded'
  }

  getMatchedSkills(requiredSkills = [], missingSkills = []) {
    const missingSet = new Set(missingSkills.map(skill => skill.toLowerCase()))
    return requiredSkills.filter(skill => !missingSet.has(skill.toLowerCase()))
  }

  convertMLCareerMatches(mlData) {
    const topPredictions = Array.isArray(mlData.top_predictions) ? mlData.top_predictions : []
    const requiredSkills = mlData.required_skills || []
    const missingSkills = mlData.missing_skills || []
    const matchedSkills = this.getMatchedSkills(requiredSkills, missingSkills)

    if (!topPredictions.length && mlData.predicted_role) {
      return [{
        title: mlData.predicted_role,
        matchedSkills,
        missingSkills,
        matchPercentage: Math.round(mlData.confidence || 0),
      }]
    }

    return topPredictions.map((prediction, index) => ({
      title: prediction.role,
      matchedSkills: index === 0 ? matchedSkills : [],
      missingSkills: index === 0 ? missingSkills : [],
      matchPercentage: Math.round(prediction.confidence || 0),
    }))
  }

  convertMLLearningRecommendation(mlData) {
    const missingSkills = mlData.missing_skills || []
    const certifications = mlData.recommended_certifications || []
    const projects = mlData.recommended_projects || []
    const nextSkill = missingSkills[0] || certifications[0] || projects[0] || 'industry skills'
    const role = mlData.predicted_role || 'your target career'

    return {
      title: `Learn ${nextSkill}`,
      description: `Strengthen your readiness for ${role} by building proficiency in ${nextSkill}.`,
      progress: Math.min(100, Math.round((this.skills.length / 10) * 100)),
    }
  }

  convertMLPlacementRecommendations(mlData) {
    const baseLocation = this.careerGoals.location || 'Remote'
    const topPredictions = Array.isArray(mlData.top_predictions) && mlData.top_predictions.length
      ? mlData.top_predictions
      : [{ role: mlData.predicted_role }]
    const today = new Date()

    return topPredictions.slice(0, 3).map((prediction, index) => {
      const date = new Date(today.getTime() + (index + 1) * 7 * 24 * 60 * 60 * 1000)
      const role = prediction.role || mlData.predicted_role || 'Career'
      return {
        company: `${role} Innovations`,
        role: `${role} Trainee`,
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        location: baseLocation,
      }
    })
  }

  async getMLDashboardRecommendations() {
    const mlService = new MLRecommendationService()
    const result = await mlService.predictFromProfile(this.profile)

    if (!result.success || !result.data) {
      return null
    }

    return {
      careerMatches: this.convertMLCareerMatches(result.data),
      placementRecommendations: this.convertMLPlacementRecommendations(result.data),
      learningRecommendation: this.convertMLLearningRecommendation(result.data),
    }
  }

  async getDashboardAnalysis() {
    const completion = this.calculateProfileCompletion()
    const strength = this.calculateProfileStrength(completion)
    const skillProgress = this.calculateSkillProgress()
    const projectAnalysis = this.calculateProjectAnalysis()
    const experience = this.calculateExperienceCount()
    let careerMatches = this.calculateCareerMatches()
    let placementRecommendations = this.calculatePlacementRecommendations()
    let learningRecommendation = this.calculateLearningRecommendation()

    try {
      const mlRecommendations = await this.getMLDashboardRecommendations()
      if (mlRecommendations) {
        careerMatches = mlRecommendations.careerMatches
        placementRecommendations = mlRecommendations.placementRecommendations
        learningRecommendation = mlRecommendations.learningRecommendation
      }
    } catch (error) {
      console.warn('ML recommendation fallback activated:', error.message)
    }

    return {
      profileCompletion: completion,
      profileStrength: strength,
      careerMatches,
      skillProgress,
      skillsCount: this.skills.length,
      projectsCount: this.projects.length,
      educationCount: this.education.length,
      experienceCount: experience.count,
      experienceLabel: experience.label,
      resumeStatus: this.getResumeStatus(),
      projectAnalysis,
      placementRecommendations,
      learningRecommendation,
    }
  }
}

module.exports = CareerAnalysisService
