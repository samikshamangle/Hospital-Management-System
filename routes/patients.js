/**
 * Patient Routes
 * Handles patient-specific operations
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Document = require('../models/Document');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/patients
 * @desc    Get all patients (with pagination and search)
 * @access  Private (Admin, Doctor, Nurse, Receptionist)
 */
router.get('/', authenticate, authorize('admin', 'doctor', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    
    // Build search query
    const searchQuery = { role: 'patient', isActive: true };
    if (search) {
      searchQuery.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get patients
    const patients = await User.find(searchQuery)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    // Get total count
    const total = await User.countDocuments(searchQuery);
    
    res.json({
      patients,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/patients/:id
 * @desc    Get patient by ID with appointments and documents
 * @access  Private
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const patient = await User.findById(req.params.id).select('-password');
    
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    // Check access: Patient can view own profile, or authorized staff
    if (req.user.role === 'patient' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Get patient's appointments
    const appointments = await Appointment.find({ patient: req.params.id })
      .populate('doctor', 'firstName lastName specialization')
      .sort({ appointmentDate: -1 });
    
    // Get patient's documents
    const documents = await Document.find({ patient: req.params.id })
      .populate('doctor', 'firstName lastName')
      .sort({ createdAt: -1 });
    
    res.json({
      patient,
      appointments,
      documents
    });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   POST /api/patients
 * @desc    Create a new patient
 * @access  Private (Admin, Receptionist)
 */
router.post('/', authenticate, authorize('admin', 'receptionist'), [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { firstName, lastName, email, password, phone, dateOfBirth, gender, bloodGroup, emergencyContact } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    
    // Create patient
    const patient = new User({
      firstName,
      lastName,
      email,
      password,
      role: 'patient',
      phone,
      dateOfBirth,
      gender,
      bloodGroup,
      emergencyContact
    });
    
    await patient.save();
    
    res.status(201).json({
      message: 'Patient created successfully',
      patient: patient.toJSON()
    });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

