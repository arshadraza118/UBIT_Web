// backend/models/Submission.js
const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: [true, 'Submission must belong to an assignment']
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Submission must be from a student']
  },
  submissionText: {
    type: String
  },
  submissionUrl: {
    type: String
  },
  grade: {
    type: Number,
    default: null
  },
  feedback: {
    type: String
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['submitted', 'graded', 'resubmitted', 'late'],
    default: 'submitted'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Submission', SubmissionSchema);
