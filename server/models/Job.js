const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  requirements: [{
    type: String,
    trim: true
  }],
  responsibilities: [{
    type: String,
    trim: true
  }],
  skills: [{
    type: String,
    trim: true
  }],
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'freelance', 'contract'],
    required: true
  },
  duration: {
    type: String,
    enum: ['short-term', 'long-term', 'ongoing'],
    required: true
  },
  compensation: {
    type: {
      type: String,
      enum: ['hourly', 'fixed', 'monthly', 'project-based'],
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    },
    range: {
      min: Number,
      max: Number
    }
  },
  location: {
    type: {
      type: String,
      enum: ['remote', 'onsite', 'hybrid'],
      required: true
    },
    city: String,
    state: String,
    country: String,
    timezone: String
  },
  experience: {
    level: {
      type: String,
      enum: ['entry', 'junior', 'mid', 'senior', 'expert'],
      required: true
    },
    years: {
      type: Number,
      min: 0
    }
  },
  benefits: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['active', 'paused', 'closed', 'draft'],
    default: 'active'
  },
  deadline: {
    type: Date
  },
  maxApplications: {
    type: Number,
    default: 100
  },
  currentApplications: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  isUrgent: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  applications: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  }]
}, {
  timestamps: true
});

// Index for search functionality
jobSchema.index({
  title: 'text',
  description: 'text',
  skills: 'text',
  tags: 'text'
});

// Virtual for checking if job is still accepting applications
jobSchema.virtual('isAcceptingApplications').get(function() {
  return this.status === 'active' && 
         this.currentApplications < this.maxApplications &&
         (!this.deadline || new Date() < this.deadline);
});

// Method to increment view count
jobSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to increment application count
jobSchema.methods.incrementApplications = function() {
  this.currentApplications += 1;
  return this.save();
};

// Ensure virtual fields are serialized
jobSchema.set('toJSON', { virtuals: true });
jobSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Job', jobSchema);
