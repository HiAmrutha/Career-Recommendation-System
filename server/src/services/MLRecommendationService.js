const axios = require('axios')

const DEFAULT_ML_API_URL = 'http://localhost:8000'
const DEFAULT_TIMEOUT_MS = 10000

class MLRecommendationService {
  constructor(options = {}) {
    const baseURL = options.baseURL || process.env.ML_API_URL || DEFAULT_ML_API_URL
    const timeout = Number(options.timeout || process.env.ML_API_TIMEOUT_MS || DEFAULT_TIMEOUT_MS)

    this.client = axios.create({
      baseURL,
      timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  static profileToPayload(profile = {}) {
    return {
      skills: MLRecommendationService.extractSkills(profile),
      projects: MLRecommendationService.extractProjects(profile),
      experience: MLRecommendationService.extractExperience(profile),
      education: MLRecommendationService.extractEducation(profile),
      certifications: MLRecommendationService.extractCertifications(profile),
    }
  }

  static extractSkills(profile) {
    return (profile.skills || [])
      .map(skill => skill.name || skill)
      .filter(Boolean)
      .map(skill => String(skill).trim())
      .filter(Boolean)
  }

  static extractProjects(profile) {
    return (profile.projects || [])
      .map(project => {
        const technologies = Array.isArray(project.technologies)
          ? project.technologies.join(', ')
          : ''
        return [
          project.title,
          project.description,
          technologies,
        ].filter(Boolean).join(' ')
      })
      .map(project => project.trim())
      .filter(Boolean)
  }

  static extractExperience(profile) {
    if (profile.isFresher && !(profile.experience || []).length) {
      return 'Fresher'
    }

    return (profile.experience || [])
      .map(item => [
        item.role,
        item.company,
        item.duration,
        item.description,
      ].filter(Boolean).join(' '))
      .map(item => item.trim())
      .filter(Boolean)
      .join(' | ')
  }

  static extractEducation(profile) {
    return (profile.education || [])
      .map(item => [
        item.level,
        item.branch,
        item.institution,
        item.year,
      ].filter(Boolean).join(' '))
      .map(item => item.trim())
      .filter(Boolean)
      .join(' | ')
  }

  static extractCertifications(profile) {
    if (!Array.isArray(profile.certifications)) {
      return []
    }

    return profile.certifications
      .map(certification => certification.name || certification.title || certification)
      .filter(Boolean)
      .map(certification => String(certification).trim())
      .filter(Boolean)
  }

  async predictFromProfile(profile) {
    const payload = MLRecommendationService.profileToPayload(profile)
    return this.predict(payload)
  }

  async predict(payload) {
    try {
      const response = await this.client.post('/predict', payload)
      return {
        success: true,
        data: response.data,
        error: null,
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: this.formatError(error),
      }
    }
  }

  formatError(error) {
    if (error.code === 'ECONNABORTED') {
      return {
        code: 'ML_API_TIMEOUT',
        message: 'The ML prediction service did not respond before the timeout.',
        status: null,
      }
    }

    if (error.response) {
      return {
        code: 'ML_API_ERROR',
        message: 'The ML prediction service returned an error response.',
        status: error.response.status,
        details: error.response.data,
      }
    }

    if (error.request) {
      return {
        code: 'ML_API_UNREACHABLE',
        message: 'The ML prediction service is unreachable.',
        status: null,
      }
    }

    return {
      code: 'ML_CLIENT_ERROR',
      message: error.message || 'Unexpected ML client error.',
      status: null,
    }
  }
}

module.exports = MLRecommendationService
