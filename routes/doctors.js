/**
 * Doctor Routes
 * Handles doctor-specific operations
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/doctors
 * @desc    Get all doctors (with pagination and search)
 * @access  Public (for appointment booking) / Private
 */
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const specialization = req.query.specialization || '';
    
    // Build search query
    const searchQuery = { role: 'doctor', isActive: true };
    if (search) {
      searchQuery.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } }
      ];
    }
    if (specialization) {
      searchQuery.specialization = { $regex: specialization, $options: 'i' };
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get doctors
    const doctors = await User.find(searchQuery)
      .select('-password')
      .sort({ firstName: 1 })
      .skip(skip)
      .limit(limit);
    
    // Get total count
    const total = await User.countDocuments(searchQuery);
    
    res.json({
      doctors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/doctors/:id
 * @desc    Get doctor by ID with appointments
 * @access  Private
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id).select('-password');
    
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    // Get doctor's appointments
    const appointments = await Appointment.find({ doctor: req.params.id })
      .populate('patient', 'firstName lastName email phone')
      .sort({ appointmentDate: -1 })
      .limit(10); // Get recent 10 appointments
    
    res.json({
      doctor,
      appointments
    });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   POST /api/doctors
 * @desc    Create a new doctor
 * @access  Private (Admin only)
 */
router.post('/', authenticate, authorize('admin'), [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('specialization').trim().notEmpty().withMessage('Specialization is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { firstName, lastName, email, password, phone, specialization, qualification, licenseNumber } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    
    // Create doctor
    const doctor = new User({
      firstName,
      lastName,
      email,
      password,
      role: 'doctor',
      phone,
      specialization,
      qualification,
      licenseNumber
    });
    
    await doctor.save();
    
    res.status(201).json({
      message: 'Doctor created successfully',
      doctor: doctor.toJSON()
    });
  } catch (error) {
    console.error('Create doctor error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

