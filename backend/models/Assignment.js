// backend/models/Assignment.js
const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add an assignment title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add an assignment description']
  },
  dueDate: {
    type: Date,
    required: [true, 'Please set a due date for the assignment']
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Please specify the course for this assignment']
  },
  maxScore: {
    type: Number,
    default: 100
  },
  type: {
    type: String,
    enum: ['Individual', 'Group'],
    default: 'Individual'
  },
  status: {
    type: String,
    enum: ['published', 'draft'],
    default: 'published'
  },
  submissions: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission'
    }
  ]
}, {
  timestamps: true
});

module.exports = mongoose.model('Assignment', AssignmentSchema);
