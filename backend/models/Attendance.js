const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  date: {
    type: String, // Format: YYYY-MM-DD
    required: true
  },
  records: [
    {
      studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      status: {
        type: String,
        enum: ['present', 'absent', 'late'],
        default: 'absent'
      }
    }
  ]
}, {
  timestamps: true
});

// Ensure a course only has one attendance record per day
AttendanceSchema.index({ courseId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
