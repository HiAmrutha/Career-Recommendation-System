const CareerAnalysisService = require('../services/CareerAnalysisService')
const Profile = require('../models/Profile')

exports.getDashboardAnalysis = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id })
    if (!profile) return res.status(404).json({ message: 'Profile not found' })
    const service = new CareerAnalysisService(profile)
    const analysis = await service.getDashboardAnalysis()
    return res.json(analysis)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Server error' })
  }
}
