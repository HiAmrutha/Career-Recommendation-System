const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
  level: String,
  institution: String,
  branch: String,
  score: String,
  year: String,
});

const skillSchema = new mongoose.Schema({
  name: String,
  level: { type: String, enum: ['Beginner','Intermediate','Advanced'], default: 'Beginner' },
});

const projectSchema = new mongoose.Schema({
  title: String,
  description: String,
  technologies: [String],
  githubLink: String,
  liveDemoLink: String,
});

const experienceSchema = new mongoose.Schema({
  company: String,
  role: String,
  duration: String,
  description: String,
});

const profileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  avatar: String,
  personalDetails: {
    fullName: String,
    gender: String,
    dob: String,
    phone: String,
    email: String,
    city: String,
    state: String,
    country: String,
    linkedin: String,
    github: String,
    portfolio: String,
  },
  education: [educationSchema],
  skills: [skillSchema],
  interests: [String],
  projects: [projectSchema],
  isFresher: { type: Boolean, default: true },
  experience: [experienceSchema],
  resume: {
    filename: String,
    path: String,
    mimetype: String,
    size: Number,
  },
  careerGoals: {
    desiredRole: String,
    domain: String,
    location: String,
    companies: String,
    objective: String,
  },
  completed: { type: Boolean, default: false },
  completionPercentage: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);
