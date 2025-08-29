const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorizeEmployer } = require('../middleware/auth');
const Job = require('../models/Job');
const { EmployerProfile } = require('../models/Profile');

const router = express.Router();

// @route   POST /api/jobs
// @desc    Create a new job posting
// @access  Private (Employers only)
router.post('/', auth, authorizeEmployer, [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Job title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Job description must be between 10 and 5000 characters'),
  body('jobType')
    .isIn(['full-time', 'part-time', 'freelance', 'contract'])
    .withMessage('Invalid job type'),
  body('duration')
    .isIn(['short-term', 'long-term', 'ongoing'])
    .withMessage('Invalid duration'),
  body('compensation.amount')
    .isNumeric()
    .withMessage('Compensation amount must be a number'),
  body('compensation.type')
    .isIn(['hourly', 'fixed', 'monthly', 'project-based'])
    .withMessage('Invalid compensation type'),
  body('experience.level')
    .isIn(['entry', 'junior', 'mid', 'senior', 'expert'])
    .withMessage('Invalid experience level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    // Check if employer has a complete profile
    const employerProfile = await EmployerProfile.findOne({ userId: req.user._id });
    if (!employerProfile) {
      return res.status(400).json({ 
        message: 'Please complete your employer profile before posting jobs' 
      });
    }

    const jobData = {
      ...req.body,
      employerId: req.user._id
    };

    // Handle arrays that might come as strings
    if (typeof jobData.requirements === 'string') {
      jobData.requirements = jobData.requirements.split(',').map(item => item.trim());
    }
    if (typeof jobData.responsibilities === 'string') {
      jobData.responsibilities = jobData.responsibilities.split(',').map(item => item.trim());
    }
    if (typeof jobData.skills === 'string') {
      jobData.skills = jobData.skills.split(',').map(item => item.trim());
    }
    if (typeof jobData.benefits === 'string') {
      jobData.benefits = jobData.benefits.split(',').map(item => item.trim());
    }
    if (typeof jobData.tags === 'string') {
      jobData.tags = jobData.tags.split(',').map(item => item.trim());
    }

    const job = new Job(jobData);
    await job.save();

    res.status(201).json({
      message: 'Job posted successfully',
      job
    });

  } catch (error) {
    console.error('Job creation error:', error);
    res.status(500).json({ 
      message: 'Server error during job creation' 
    });
  }
});

// @route   GET /api/jobs
// @desc    Get all jobs with filtering and search
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      jobType,
      location,
      experience,
      minSalary,
      maxSalary,
      skills,
      status = 'active',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    let query = { status };

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by job type
    if (jobType) {
      query.jobType = jobType;
    }

    // Filter by location
    if (location) {
      if (location === 'remote') {
        query['location.type'] = 'remote';
      } else {
        query['location.city'] = new RegExp(location, 'i');
      }
    }

    // Filter by experience level
    if (experience) {
      query['experience.level'] = experience;
    }

    // Filter by salary range
    if (minSalary || maxSalary) {
      query['compensation.amount'] = {};
      if (minSalary) query['compensation.amount'].$gte = parseFloat(minSalary);
      if (maxSalary) query['compensation.amount'].$lte = parseFloat(maxSalary);
    }

    // Filter by skills
    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim());
      query.skills = { $in: skillsArray };
    }

    // Sorting
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const jobs = await Job.find(query)
      .populate('employerId', 'email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort(sortOptions);

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    });

  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get job by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id)
      .populate('employerId', 'email')
      .populate({
        path: 'employerId',
        populate: {
          path: 'profile',
          model: 'EmployerProfile'
        }
      });

    if (!job) {
      return res.status(404).json({ 
        message: 'Job not found' 
      });
    }

    // Increment view count
    await job.incrementViews();

    res.json({ job });

  } catch (error) {
    console.error('Get job by ID error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update job posting
// @access  Private (Job owner only)
router.put('/:id', auth, authorizeEmployer, async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ 
        message: 'Job not found' 
      });
    }

    // Check if user owns this job
    if (job.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to update this job' 
      });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Job updated successfully',
      job: updatedJob
    });

  } catch (error) {
    console.error('Job update error:', error);
    res.status(500).json({ 
      message: 'Server error during job update' 
    });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete job posting
// @access  Private (Job owner only)
router.delete('/:id', auth, authorizeEmployer, async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ 
        message: 'Job not found' 
      });
    }

    // Check if user owns this job
    if (job.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to delete this job' 
      });
    }

    await Job.findByIdAndDelete(id);

    res.json({
      message: 'Job deleted successfully'
    });

  } catch (error) {
    console.error('Job deletion error:', error);
    res.status(500).json({ 
      message: 'Server error during job deletion' 
    });
  }
});

// @route   GET /api/jobs/employer/my-jobs
// @desc    Get employer's own job postings
// @access  Private (Employers only)
router.get('/employer/my-jobs', auth, authorizeEmployer, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    let query = { employerId: req.user._id };
    if (status) {
      query.status = status;
    }

    const jobs = await Job.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });

  } catch (error) {
    console.error('Get employer jobs error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// @route   PATCH /api/jobs/:id/status
// @desc    Update job status
// @access  Private (Job owner only)
router.patch('/:id/status', auth, authorizeEmployer, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'paused', 'closed', 'draft'].includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status' 
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({ 
        message: 'Job not found' 
      });
    }

    // Check if user owns this job
    if (job.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to update this job' 
      });
    }

    job.status = status;
    await job.save();

    res.json({
      message: 'Job status updated successfully',
      job
    });

  } catch (error) {
    console.error('Job status update error:', error);
    res.status(500).json({ 
      message: 'Server error during status update' 
    });
  }
});

module.exports = router;
