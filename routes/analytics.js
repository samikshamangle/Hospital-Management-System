/**
 * Analytics Routes
 * Provides statistics and analytics data
 */

const express = require('express');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Document = require('../models/Document');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/analytics/dashboard
 * @desc    Get dashboard statistics
 * @access  Private (Admin)
 */
router.get('/dashboard', authenticate, authorize('admin'), async (req, res) => {
  try {
    // Total counts
    const totalPatients = await User.countDocuments({ role: 'patient', isActive: true });
    const totalDoctors = await User.countDocuments({ role: 'doctor', isActive: true });
    const totalNurses = await User.countDocuments({ role: 'nurse', isActive: true });
    const totalReceptionists = await User.countDocuments({ role: 'receptionist', isActive: true });
    
    // Appointment statistics
    const totalAppointments = await Appointment.countDocuments();
    const scheduledAppointments = await Appointment.countDocuments({ status: 'scheduled' });
    const confirmedAppointments = await Appointment.countDocuments({ status: 'confirmed' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });
    
    // Recent appointments (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentAppointments = await Appointment.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });
    
    // Document statistics
    const totalDocuments = await Document.countDocuments();
    const verifiedDocuments = await Document.countDocuments({ isVerified: true });
    
    // Today's appointments
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const todayAppointments = await Appointment.countDocuments({
      appointmentDate: { $gte: today, $lt: tomorrow }
    });
    
    res.json({
      users: {
        totalPatients,
        totalDoctors,
        totalNurses,
        totalReceptionists
      },
      appointments: {
        total: totalAppointments,
        scheduled: scheduledAppointments,
        confirmed: confirmedAppointments,
        completed: completedAppointments,
        cancelled: cancelledAppointments,
        today: todayAppointments,
        recent: recentAppointments
      },
      documents: {
        total: totalDocuments,
        verified: verifiedDocuments
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/analytics/doctor/:id
 * @desc    Get doctor-specific statistics
 * @access  Private
 */
router.get('/doctor/:id', authenticate, async (req, res) => {
  try {
    let doctorId = req.params.id;
    
    // If 'current' is passed, use the authenticated user's ID
    if (doctorId === 'current') {
      doctorId = req.user._id.toString();
    }
    
    // Check access: Doctor can only view their own stats
    if (req.user.role === 'doctor' && req.user._id.toString() !== doctorId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const totalAppointments = await Appointment.countDocuments({ doctor: doctorId });
    const completedAppointments = await Appointment.countDocuments({ 
      doctor: doctorId, 
      status: 'completed' 
    });
    const upcomingAppointments = await Appointment.countDocuments({ 
      doctor: doctorId, 
      status: { $in: ['scheduled', 'confirmed'] }
    });
    
    const totalDocuments = await Document.countDocuments({ doctor: doctorId });
    
    res.json({
      doctorId,
      appointments: {
        total: totalAppointments,
        completed: completedAppointments,
        upcoming: upcomingAppointments
      },
      documents: {
        total: totalDocuments
      }
    });
  } catch (error) {
    console.error('Get doctor analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

