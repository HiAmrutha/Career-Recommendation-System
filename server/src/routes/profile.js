const express = require('express')
const multer = require('multer')
const path = require('path')
const router = express.Router()
const auth = require('../middleware/authMiddleware')
const { getProfile, saveProfile, uploadResume } = require('../controllers/profileController')

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads'))
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now()
    cb(null, `${req.user.id}-${timestamp}${path.extname(file.originalname)}`)
  }
})

const fileFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  cb(null, allowed.includes(file.mimetype))
}

const upload = multer({ storage, fileFilter })

router.get('/', auth, getProfile)
router.post('/', auth, saveProfile)
router.post('/resume', auth, upload.single('resume'), uploadResume)

module.exports = router
