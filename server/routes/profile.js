const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const { auth, authorizeJobSeeker, authorizeEmployer } = require('../middleware/auth');
const { JobSeekerProfile, EmployerProfile } = require('../models/Profile');
const User = require('../models/User');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and document files are allowed!'));
    }
  }
});

// @route   POST /api/profile
// @desc    Create or update profile
// @access  Private
router.post('/', auth, upload.fields([
  { name: 'picture', maxCount: 1 },
  { name: 'resume', maxCount: 1 },
  { name: 'companyLogo', maxCount: 1 }
]), async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { role } = req.user;
    const files = req.files;

    let profileData = {
      userId: req.user._id,
      ...req.body
    };

    // Handle file uploads
    if (files) {
      if (files.picture) {
        profileData.picture = `/uploads/${files.picture[0].filename}`;
      }
      if (files.resume) {
        profileData.resume = `/uploads/${files.resume[0].filename}`;
      }
      if (files.companyLogo) {
        profileData.companyLogo = `/uploads/${files.companyLogo[0].filename}`;
      }
    }

    let profile;

    if (role === 'jobseeker') {
      // Validate job seeker specific fields
      if (!req.body.name || !req.body.role) {
        return res.status(400).json({ 
          message: 'Name and role are required for job seeker profile' 
        });
      }

      // Check if profile already exists
      let existingProfile = await JobSeekerProfile.findOne({ userId: req.user._id });
      
      if (existingProfile) {
        // Update existing profile
        profile = await JobSeekerProfile.findOneAndUpdate(
          { userId: req.user._id },
          profileData,
          { new: true, runValidators: true }
        );
      } else {
        // Create new profile
        profile = new JobSeekerProfile(profileData);
        await profile.save();
      }
    } else if (role === 'employer') {
      // Validate employer specific fields
      if (!req.body.companyName) {
        return res.status(400).json({ 
          message: 'Company name is required for employer profile' 
        });
      }

      // Check if profile already exists
      let existingProfile = await EmployerProfile.findOne({ userId: req.user._id });
      
      if (existingProfile) {
        // Update existing profile
        profile = await EmployerProfile.findOneAndUpdate(
          { userId: req.user._id },
          profileData,
          { new: true, runValidators: true }
        );
      } else {
        // Create new profile
        profile = new EmployerProfile(profileData);
        await profile.save();
      }
    }

    // Update user's profile completion status
    await User.findByIdAndUpdate(req.user._id, { isProfileComplete: true });

    res.json({
      message: 'Profile created/updated successfully',
      profile
    });

  } catch (error) {
    console.error('Profile creation error:', error);
    res.status(500).json({ 
      message: 'Server error during profile creation' 
    });
  }
});

// @route   GET /api/profile
// @desc    Get user's profile
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { role } = req.user;
    let profile;

    if (role === 'jobseeker') {
      profile = await JobSeekerProfile.findOne({ userId: req.user._id });
    } else if (role === 'employer') {
      profile = await EmployerProfile.findOne({ userId: req.user._id });
    }

    if (!profile) {
      return res.status(404).json({ 
        message: 'Profile not found' 
      });
    }

    res.json({ profile });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// @route   GET /api/profile/:id
// @desc    Get profile by ID (public)
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Try to find job seeker profile first
    let profile = await JobSeekerProfile.findById(id);
    
    if (!profile) {
      // Try employer profile
      profile = await EmployerProfile.findById(id);
    }

    if (!profile) {
      return res.status(404).json({ 
        message: 'Profile not found' 
      });
    }

    res.json({ profile });

  } catch (error) {
    console.error('Get profile by ID error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// @route   PUT /api/profile
// @desc    Update profile
// @access  Private
router.put('/', auth, upload.fields([
  { name: 'picture', maxCount: 1 },
  { name: 'resume', maxCount: 1 },
  { name: 'companyLogo', maxCount: 1 }
]), async (req, res) => {
  try {
    const { role } = req.user;
    const files = req.files;

    let profileData = { ...req.body };

    // Handle file uploads
    if (files) {
      if (files.picture) {
        profileData.picture = `/uploads/${files.picture[0].filename}`;
      }
      if (files.resume) {
        profileData.resume = `/uploads/${files.resume[0].filename}`;
      }
      if (files.companyLogo) {
        profileData.companyLogo = `/uploads/${files.companyLogo[0].filename}`;
      }
    }

    let profile;

    if (role === 'jobseeker') {
      profile = await JobSeekerProfile.findOneAndUpdate(
        { userId: req.user._id },
        profileData,
        { new: true, runValidators: true }
      );
    } else if (role === 'employer') {
      profile = await EmployerProfile.findOneAndUpdate(
        { userId: req.user._id },
        profileData,
        { new: true, runValidators: true }
      );
    }

    if (!profile) {
      return res.status(404).json({ 
        message: 'Profile not found' 
      });
    }

    res.json({
      message: 'Profile updated successfully',
      profile
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ 
      message: 'Server error during profile update' 
    });
  }
});

// @route   GET /api/profile/jobseekers
// @desc    Get all job seeker profiles (for employers)
// @access  Private (Employers only)
router.get('/jobseekers', auth, authorizeEmployer, async (req, res) => {
  try {
    const { page = 1, limit = 10, skills, location, availability } = req.query;
    
    let query = {};
    
    if (skills) {
      query.skills = { $in: skills.split(',') };
    }
    
    if (location) {
      query['location.city'] = new RegExp(location, 'i');
    }
    
    if (availability) {
      query.availability = availability;
    }

    const profiles = await JobSeekerProfile.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await JobSeekerProfile.countDocuments(query);

    res.json({
      profiles,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get job seekers error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

module.exports = router;
