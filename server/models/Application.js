const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  jobSeekerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'shortlisted', 'accepted', 'rejected', 'withdrawn'],
    default: 'pending'
  },
  coverLetter: {
    type: String,
    required: true,
    maxlength: 2000
  },
  resume: {
    type: String,
    required: true
  },
  portfolio: {
    type: String
  },
  expectedSalary: {
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    },
    period: {
      type: String,
      enum: ['hourly', 'monthly', 'project'],
      default: 'hourly'
    }
  },
  availability: {
    startDate: {
      type: Date
    },
    hoursPerWeek: {
      type: Number,
      min: 1,
      max: 168
    },
    timezone: {
      type: String
    }
  },
  skills: [{
    name: String,
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert']
    }
  }],
  experience: {
    years: {
      type: Number,
      min: 0
    },
    relevantProjects: [{
      title: String,
      description: String,
      technologies: [String],
      duration: String
    }]
  },
  rejectionReason: {
    type: String,
    maxlength: 500
  },
  employerNotes: {
    type: String,
    maxlength: 1000
  },
  interviewScheduled: {
    type: Boolean,
    default: false
  },
  interviewDetails: {
    date: Date,
    time: String,
    type: {
      type: String,
      enum: ['phone', 'video', 'onsite']
    },
    platform: String,
    notes: String
  },
  messages: [{
    sender: {
      type: String,
      enum: ['jobseeker', 'employer']
    },
    message: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    }
  }],
  appliedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
applicationSchema.index({ jobId: 1, jobSeekerId: 1 }, { unique: true });
applicationSchema.index({ employerId: 1, status: 1 });
applicationSchema.index({ jobSeekerId: 1, status: 1 });

// Virtual for application age
applicationSchema.virtual('ageInDays').get(function() {
  return Math.floor((Date.now() - this.appliedAt) / (1000 * 60 * 60 * 24));
});

// Method to update status
applicationSchema.methods.updateStatus = function(newStatus, reason = null) {
  this.status = newStatus;
  if (reason && newStatus === 'rejected') {
    this.rejectionReason = reason;
  }
  this.lastUpdated = new Date();
  return this.save();
};

// Method to add message
applicationSchema.methods.addMessage = function(sender, message) {
  this.messages.push({
    sender,
    message,
    timestamp: new Date()
  });
  this.lastUpdated = new Date();
  return this.save();
};

// Method to mark messages as read
applicationSchema.methods.markMessagesAsRead = function(sender) {
  this.messages.forEach(msg => {
    if (msg.sender !== sender) {
      msg.isRead = true;
    }
  });
  return this.save();
};

// Ensure virtual fields are serialized
applicationSchema.set('toJSON', { virtuals: true });
applicationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Application', applicationSchema);
