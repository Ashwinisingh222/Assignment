const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const { auth, authorizeJobSeeker, authorizeEmployer } = require('../middleware/auth');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { JobSeekerProfile } = require('../models/Profile');

const router = express.Router();

// Configure multer for resume uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF and Word documents are allowed for resumes!'));
    }
  }
});

// @route   POST /api/applications
// @desc    Apply to a job
// @access  Private (Job Seekers only)
router.post('/', auth, authorizeJobSeeker, upload.single('resume'), [
  body('jobId')
    .isMongoId()
    .withMessage('Valid job ID is required'),
  body('coverLetter')
    .trim()
    .isLength({ min: 50, max: 2000 })
    .withMessage('Cover letter must be between 50 and 2000 characters'),
  body('expectedSalary.amount')
    .isNumeric()
    .withMessage('Expected salary amount must be a number'),
  body('expectedSalary.period')
    .isIn(['hourly', 'monthly', 'project'])
    .withMessage('Invalid salary period')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { jobId } = req.body;

    // Check if job exists and is active
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ 
        message: 'Job not found' 
      });
    }

    if (job.status !== 'active') {
      return res.status(400).json({ 
        message: 'This job is not accepting applications' 
      });
    }

    if (!job.isAcceptingApplications) {
      return res.status(400).json({ 
        message: 'This job is no longer accepting applications' 
      });
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({
      jobId,
      jobSeekerId: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({ 
        message: 'You have already applied to this job' 
      });
    }

    // Check if job seeker has a complete profile
    const jobSeekerProfile = await JobSeekerProfile.findOne({ userId: req.user._id });
    if (!jobSeekerProfile) {
      return res.status(400).json({ 
        message: 'Please complete your profile before applying to jobs' 
      });
    }

    const applicationData = {
      ...req.body,
      jobSeekerId: req.user._id,
      employerId: job.employerId
    };

    // Handle resume upload
    if (req.file) {
      applicationData.resume = `/uploads/${req.file.filename}`;
    } else if (jobSeekerProfile.resume) {
      // Use existing resume from profile
      applicationData.resume = jobSeekerProfile.resume;
    } else {
      return res.status(400).json({ 
        message: 'Resume is required. Please upload a resume or add one to your profile.' 
      });
    }

    // Handle arrays that might come as strings
    if (typeof applicationData.skills === 'string') {
      applicationData.skills = applicationData.skills.split(',').map(skill => {
        const [name, level] = skill.trim().split(':');
        return { name: name.trim(), level: level?.trim() || 'intermediate' };
      });
    }

    if (typeof applicationData.experience?.relevantProjects === 'string') {
      applicationData.experience.relevantProjects = applicationData.experience.relevantProjects
        .split(';')
        .map(project => {
          const [title, description, technologies, duration] = project.split('|');
          return {
            title: title?.trim(),
            description: description?.trim(),
            technologies: technologies?.split(',').map(tech => tech.trim()) || [],
            duration: duration?.trim()
          };
        });
    }

    const application = new Application(applicationData);
    await application.save();

    // Increment job application count
    await job.incrementApplications();

    res.status(201).json({
      message: 'Application submitted successfully',
      application
    });

  } catch (error) {
    console.error('Application creation error:', error);
    res.status(500).json({ 
      message: 'Server error during application submission' 
    });
  }
});

// @route   GET /api/applications/jobseeker/my-applications
// @desc    Get job seeker's applications
// @access  Private (Job Seekers only)
router.get('/jobseeker/my-applications', auth, authorizeJobSeeker, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    let query = { jobSeekerId: req.user._id };
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('jobId', 'title companyName location compensation')
      .populate('employerId', 'email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ appliedAt: -1 });

    const total = await Application.countDocuments(query);

    res.json({
      applications,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });

  } catch (error) {
    console.error('Get job seeker applications error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// @route   GET /api/applications/employer/applications
// @desc    Get applications for employer's jobs
// @access  Private (Employers only)
router.get('/employer/applications', auth, authorizeEmployer, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, jobId } = req.query;

    let query = { employerId: req.user._id };
    if (status) {
      query.status = status;
    }
    if (jobId) {
      query.jobId = jobId;
    }

    const applications = await Application.find(query)
      .populate('jobId', 'title')
      .populate('jobSeekerId', 'email')
      .populate({
        path: 'jobSeekerId',
        populate: {
          path: 'profile',
          model: 'JobSeekerProfile',
          select: 'name role skills picture'
        }
      })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ appliedAt: -1 });

    const total = await Application.countDocuments(query);

    res.json({
      applications,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });

  } catch (error) {
    console.error('Get employer applications error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// @route   GET /api/applications/:id
// @desc    Get application by ID
// @access  Private (Application owner or employer)
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const application = await Application.findById(id)
      .populate('jobId')
      .populate('jobSeekerId', 'email')
      .populate('employerId', 'email')
      .populate({
        path: 'jobSeekerId',
        populate: {
          path: 'profile',
          model: 'JobSeekerProfile'
        }
      });

    if (!application) {
      return res.status(404).json({ 
        message: 'Application not found' 
      });
    }

    // Check if user has access to this application
    if (application.jobSeekerId._id.toString() !== req.user._id.toString() &&
        application.employerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to view this application' 
      });
    }

    res.json({ application });

  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// @route   PATCH /api/applications/:id/status
// @desc    Update application status (Employer only)
// @access  Private (Employers only)
router.patch('/:id/status', auth, authorizeEmployer, [
  body('status')
    .isIn(['pending', 'reviewing', 'shortlisted', 'accepted', 'rejected'])
    .withMessage('Invalid status'),
  body('rejectionReason')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Rejection reason must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { id } = req.params;
    const { status, rejectionReason, employerNotes } = req.body;

    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({ 
        message: 'Application not found' 
      });
    }

    // Check if user owns the job this application is for
    if (application.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to update this application' 
      });
    }

    // Update application status
    await application.updateStatus(status, rejectionReason);

    // Update employer notes if provided
    if (employerNotes) {
      application.employerNotes = employerNotes;
      await application.save();
    }

    res.json({
      message: 'Application status updated successfully',
      application
    });

  } catch (error) {
    console.error('Application status update error:', error);
    res.status(500).json({ 
      message: 'Server error during status update' 
    });
  }
});

// @route   POST /api/applications/:id/message
// @desc    Add message to application
// @access  Private (Application participants only)
router.post('/:id/message', auth, [
  body('message')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { id } = req.params;
    const { message } = req.body;

    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({ 
        message: 'Application not found' 
      });
    }

    // Check if user is part of this application
    if (application.jobSeekerId.toString() !== req.user._id.toString() &&
        application.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to message on this application' 
      });
    }

    const sender = application.jobSeekerId.toString() === req.user._id.toString() 
      ? 'jobseeker' 
      : 'employer';

    await application.addMessage(sender, message);

    res.json({
      message: 'Message added successfully',
      application
    });

  } catch (error) {
    console.error('Add message error:', error);
    res.status(500).json({ 
      message: 'Server error during message addition' 
    });
  }
});

// @route   DELETE /api/applications/:id
// @desc    Withdraw application (Job Seeker only)
// @access  Private (Job Seekers only)
router.delete('/:id', auth, authorizeJobSeeker, async (req, res) => {
  try {
    const { id } = req.params;

    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({ 
        message: 'Application not found' 
      });
    }

    // Check if user owns this application
    if (application.jobSeekerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to withdraw this application' 
      });
    }

    // Check if application can be withdrawn
    if (['accepted', 'rejected'].includes(application.status)) {
      return res.status(400).json({ 
        message: 'Cannot withdraw an application that has been accepted or rejected' 
      });
    }

    application.status = 'withdrawn';
    await application.save();

    res.json({
      message: 'Application withdrawn successfully'
    });

  } catch (error) {
    console.error('Application withdrawal error:', error);
    res.status(500).json({ 
      message: 'Server error during application withdrawal' 
    });
  }
});

module.exports = router;
