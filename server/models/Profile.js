const mongoose = require('mongoose');

const jobSeekerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  picture: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    required: true,
    trim: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  preferences: {
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'freelance', 'contract'],
      default: 'freelance'
    },
    remoteWork: {
      type: Boolean,
      default: true
    },
    minSalary: {
      type: Number,
      default: 0
    }
  },
  certifications: [{
    name: String,
    issuer: String,
    date: Date,
    credentialId: String
  }],
  projects: [{
    title: String,
    description: String,
    technologies: [String],
    githubUrl: String,
    liveUrl: String,
    image: String
  }],
  experience: [{
    title: String,
    company: String,
    startDate: Date,
    endDate: Date,
    current: {
      type: Boolean,
      default: false
    },
    description: String
  }],
  education: [{
    degree: String,
    institution: String,
    field: String,
    startDate: Date,
    endDate: Date,
    gpa: Number
  }],
  location: {
    city: String,
    state: String,
    country: String,
    timezone: String
  },
  resume: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    maxlength: 500
  },
  socialLinks: {
    linkedin: String,
    github: String,
    portfolio: String,
    twitter: String
  },
  availability: {
    type: String,
    enum: ['available', 'busy', 'unavailable'],
    default: 'available'
  }
}, {
  timestamps: true
});

const employerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyLogo: {
    type: String,
    default: ''
  },
  companyName: {
    type: String,
    required: true,
    trim: true
  },
  foundingYear: {
    type: Number
  },
  about: {
    type: String,
    maxlength: 1000
  },
  industry: {
    type: String,
    trim: true
  },
  companySize: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '500+']
  },
  location: {
    city: String,
    state: String,
    country: String
  },
  website: {
    type: String
  },
  socialLinks: {
    linkedin: String,
    twitter: String,
    facebook: String
  },
  contactInfo: {
    phone: String,
    email: String
  },
  verified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Create a discriminator for different profile types
const profileSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['jobseeker', 'employer'],
    required: true
  }
}, {
  timestamps: true,
  discriminatorKey: 'type'
});

const Profile = mongoose.model('Profile', profileSchema);
const JobSeekerProfile = Profile.discriminator('jobseeker', jobSeekerProfileSchema);
const EmployerProfile = Profile.discriminator('employer', employerProfileSchema);

module.exports = { Profile, JobSeekerProfile, EmployerProfile };
