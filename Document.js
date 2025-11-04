/**
 * Document Model
 * Stores information about uploaded documents (prescriptions, test results, etc.)
 */

const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  // Reference to patient (who owns the document)
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Patient is required']
  },
  
  // Reference to doctor (who uploaded/created the document)
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Doctor is required']
  },
  
  // Reference to appointment (if document is related to an appointment)
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  
  // Document details
  title: {
    type: String,
    required: [true, 'Document title is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  
  // File information
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number // Size in bytes
  },
  fileType: {
    type: String // MIME type (e.g., 'application/pdf', 'image/jpeg')
  },
  
  // Document type/category
  documentType: {
    type: String,
    enum: ['prescription', 'test-report', 'x-ray', 'scan', 'certificate', 'other'],
    default: 'other'
  },
  
  // Verification status (for admin review)
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: {
    type: Date
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
documentSchema.index({ patient: 1, createdAt: -1 });
documentSchema.index({ doctor: 1 });

module.exports = mongoose.model('Document', documentSchema);

