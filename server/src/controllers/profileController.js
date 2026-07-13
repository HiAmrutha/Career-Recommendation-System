const Profile = require('../models/Profile')
const User = require('../models/User')

function calculateCompletion(profile) {
  let score = 0
  if (profile.personalDetails && profile.personalDetails.fullName) score += 20
  if (profile.education?.length) score += 20
  if (profile.skills?.length) score += 15
  if (profile.projects?.length) score += 15
  if (profile.isFresher || profile.experience?.length) score += 10
  if (profile.resume?.path) score += 10
  if (profile.careerGoals?.desiredRole) score += 10
  return Math.min(score, 100)
}

exports.getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id })
    if (!profile) return res.json({ profile: null, profileCompleted: false, completionPercentage: 0 })
    return res.json({ profile, profileCompleted: profile.completed, completionPercentage: profile.completionPercentage })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

exports.saveProfile = async (req, res) => {
  try {
    const data = req.body
    let profile = await Profile.findOne({ user: req.user.id })
    if (!profile) {
      profile = new Profile({ user: req.user.id, ...data })
    } else {
      Object.assign(profile, data)
    }
    profile.completionPercentage = calculateCompletion(profile)
    profile.completed = profile.completionPercentage === 100
    await profile.save()
    await User.findByIdAndUpdate(req.user.id, { profileCompleted: profile.completed })
    return res.json({ profile, profileCompleted: profile.completed, completionPercentage: profile.completionPercentage })
  } catch (err) {
    console.error('Profile save error:', err.message, err.stack)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' })
    const profile = await Profile.findOne({ user: req.user.id })
    if (!profile) return res.status(404).json({ message: 'Profile not found' })
    profile.resume = {
      filename: req.file.originalname,
      path: req.file.path,
      mimetype: req.file.mimetype,
      size: req.file.size,
    }
    profile.completionPercentage = calculateCompletion(profile)
    profile.completed = profile.completionPercentage === 100
    await profile.save()
    await User.findByIdAndUpdate(req.user.id, { profileCompleted: profile.completed })
    return res.json({ profile, profileCompleted: profile.completed, completionPercentage: profile.completionPercentage })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}
