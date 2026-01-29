// Result.js - This file defines the Mongoose schema and model for a student's academic results.

// --- 1. IMPORT DEPENDENCIES ---
const mongoose = require('mongoose');

// --- 2. DEFINE THE RESULT SCHEMA ---
// This schema represents a student's overall academic record,
// including grades from multiple courses and their calculated GPA.
const ResultSchema = new mongoose.Schema({
  // 'studentId' field:
  // - type: mongoose.Schema.Types.ObjectId establishes a reference to the User model.
  // - ref: 'User' specifies that this ID refers to a document in the 'User' collection (a student).
  // - required: true, every result record must be linked to a student.
  // - unique: true, ensures each student has only one overall result record.
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References the User model (for the student)
    required: [true, 'Result must be linked to a student'],
    unique: true // A student should only have one overall academic result document
  },
  // 'grades' field:
  // - An array of embedded objects, each representing a grade received in a specific course.
  grades: [
    {
      // 'courseId': Reference to the Course model.
      courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course', // References the Course model
        required: [true, 'Grade entry must be linked to a course']
      },
      // 'grade': The grade received for the course (e.g., "A", "B+", "Pass").
      grade: {
        type: String,
        required: [true, 'Please provide the grade']
      },
      // 'credits': The number of credits for the course. Essential for GPA calculation.
      credits: {
        type: Number,
        required: [true, 'Please provide course credits'],
        min: [0.5, 'Credits must be at least 0.5']
      },
      // 'semester': The academic semester when the course was taken (e.g., "Fall 2023").
      semester: {
        type: String,
        required: [true, 'Please provide the semester']
      }
    }
  ],
  // 'overallGPA' field:
  // - type: Number, to store the student's cumulative Grade Point Average.
  // - default: 0.0, initial GPA.
  overallGPA: {
    type: Number,
    default: 0.0
  }
}, {
  // timestamps: true automatically adds 'createdAt' and 'updatedAt' fields.
  timestamps: true
});

// --- 3. CREATE AND EXPORT THE MODEL ---
module.exports = mongoose.model('Result', ResultSchema);
