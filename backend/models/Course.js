// Course.js - This file defines the Mongoose schema and model for our Course data.

// --- 1. IMPORT DEPENDENCIES ---
const mongoose = require('mongoose');

// --- 2. DEFINE THE COURSE SCHEMA ---
const CourseSchema = new mongoose.Schema({
  // 'title' field:
  // - type: String for text.
  // - required: true, every course needs a title.
  // - unique: true, ensures no two courses have the exact same title.
  // - trim: true, removes leading/trailing whitespace.
  title: {
    type: String,
    required: [true, 'Please add a course title'],
    unique: true,
    trim: true
  },
  // 'description' field:
  // - type: String for text.
  // - required: true, provides details about the course.
  description: {
    type: String,
    required: [true, 'Please add a course description']
  },
  program: {
    type: String,
    enum: ['Software Engineering', 'Computer Science', 'Artificial Intelligence'],
    required: true
  },
  shift: {
    type: String,
    enum: ['Morning', 'Evening'],
    required: true
  },
  section: {
    type: String,
    required: true // e.g. 'A', 'B', 'C'
  },
  // 'teacher' field:
  // - type: mongoose.Schema.Types.ObjectId establishes a reference to another document.
  // - ref: 'User' specifies that this ID refers to a document in the 'User' collection.
  // - required: true, every course must have a teacher.
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References the User model
    required: [true, 'Please assign a teacher to this course']
  },
  // 'students' field:
  // - An array of student IDs, linking to the 'User' model.
  // - This allows a course to have multiple students enrolled.
  students: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User' // References the User model
    }
  ],
  // 'assignments' field:
  // - An array of assignment IDs, linking to the 'Assignment' model (to be created later).
  // - This allows a course to have multiple assignments.
  assignments: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment' // References the Assignment model (will be created later)
    }
  ]
}, {
  // timestamps: true automatically adds 'createdAt' and 'updatedAt' fields.
  timestamps: true
});

// --- 3. CREATE AND EXPORT THE MODEL ---
module.exports = mongoose.model('Course', CourseSchema);
