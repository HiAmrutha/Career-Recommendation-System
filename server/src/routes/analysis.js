const express = require('express')
const router = express.Router()
const auth = require('../middleware/authMiddleware')
const { getDashboardAnalysis } = require('../controllers/analysisController')

router.get('/dashboard', auth, getDashboardAnalysis)

module.exports = router
