/**
 * Appointment Routes
 * Handles appointment CRUD operations
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/appointments
 * @desc    Get all appointments (with filters and pagination)
 * @access  Private
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || '';
    const patientId = req.query.patientId || '';
    const doctorId = req.query.doctorId || '';
    
    // Build query based on user role
    const query = {};
    
    if (req.user.role === 'patient') {
      query.patient = req.user._id;
    } else if (req.user.role === 'doctor') {
      query.doctor = req.user._id;
    }
    // Admin, Nurse, Receptionist can see all appointments
    
    if (patientId) {
      query.patient = patientId;
    }
    if (doctorId) {
      query.doctor = doctorId;
    }
    if (status) {
      query.status = status;
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get appointments
    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName specialization')
      .populate('createdBy', 'firstName lastName')
      .sort({ appointmentDate: -1, appointmentTime: -1 })
      .skip(skip)
      .limit(limit);
    
    // Get total count
    const total = await Appointment.countDocuments(query);
    
    res.json({
      appointments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/appointments/:id
 * @desc    Get appointment by ID
 * @access  Private
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone bloodGroup')
      .populate('doctor', 'firstName lastName specialization qualification')
      .populate('createdBy', 'firstName lastName');
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Check access: Patient can view own appointments, Doctor can view their appointments
    if (req.user.role === 'patient' && appointment.patient._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (req.user.role === 'doctor' && appointment.doctor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json({ appointment });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   POST /api/appointments
 * @desc    Create a new appointment
 * @access  Private (Patient, Receptionist, Admin)
 */
router.post('/', authenticate, authorize('patient', 'receptionist', 'admin'), [
  body('patient').notEmpty().withMessage('Patient is required'),
  body('doctor').notEmpty().withMessage('Doctor is required'),
  body('appointmentDate').notEmpty().withMessage('Appointment date is required'),
  body('appointmentTime').notEmpty().withMessage('Appointment time is required'),
  body('reason').trim().notEmpty().withMessage('Reason is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { patient, doctor, appointmentDate, appointmentTime, reason, notes } = req.body;
    
    // Verify patient and doctor exist
    const patientUser = await User.findById(patient);
    const doctorUser = await User.findById(doctor);
    
    if (!patientUser || patientUser.role !== 'patient') {
      return res.status(400).json({ message: 'Invalid patient' });
    }
    if (!doctorUser || doctorUser.role !== 'doctor') {
      return res.status(400).json({ message: 'Invalid doctor' });
    }
    
    // Patients can only create appointments for themselves
    if (req.user.role === 'patient' && patient !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only book appointments for yourself' });
    }
    
    // Create appointment
    const appointment = new Appointment({
      patient,
      doctor,
      appointmentDate,
      appointmentTime,
      reason,
      notes,
      createdBy: req.user._id
    });
    
    await appointment.save();
    
    // Populate references for response
    await appointment.populate('patient', 'firstName lastName');
    await appointment.populate('doctor', 'firstName lastName specialization');
    
    res.status(201).json({
      message: 'Appointment created successfully',
      appointment
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   PUT /api/appointments/:id
 * @desc    Update appointment
 * @access  Private
 */
router.put('/:id', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Check access
    if (req.user.role === 'patient' && appointment.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (req.user.role === 'doctor' && appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Update fields
    const { appointmentDate, appointmentTime, status, reason, notes, diagnosis } = req.body;
    
    if (appointmentDate) appointment.appointmentDate = appointmentDate;
    if (appointmentTime) appointment.appointmentTime = appointmentTime;
    if (status) appointment.status = status;
    if (reason) appointment.reason = reason;
    if (notes !== undefined) appointment.notes = notes;
    if (diagnosis) appointment.diagnosis = diagnosis;
    
    await appointment.save();
    
    await appointment.populate('patient', 'firstName lastName');
    await appointment.populate('doctor', 'firstName lastName specialization');
    
    res.json({
      message: 'Appointment updated successfully',
      appointment
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   DELETE /api/appointments/:id
 * @desc    Delete appointment
 * @access  Private
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Check access: Only admin, receptionist, or the patient/doctor can delete
    if (req.user.role !== 'admin' && req.user.role !== 'receptionist') {
      if (appointment.patient.toString() !== req.user._id.toString() && 
          appointment.doctor.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }
    
    await Appointment.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

