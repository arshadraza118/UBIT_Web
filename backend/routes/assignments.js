// backend/routes/assignments.js
const express = require('express');
const router = express.Router();

const {
  getAssignments,
  getAssignmentById,
  getAssignmentSubmissions,
  submitAssignment,
  gradeSubmission,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} = require('../controllers/assignmentController');

const { protect, teacher } = require('../middleware/authMiddleware');

// @route   GET /api/assignments
// @desc    Get all assignments
// @access  Private
router.get('/', protect, getAssignments);

// @route   POST /api/assignments
// @desc    Create an assignment
// @access  Private (Teacher/Admin)
router.post('/', protect, teacher, createAssignment);

// @route   GET /api/assignments/:id
// @desc    Get assignment by ID
// @access  Private
router.get('/:id', protect, getAssignmentById);

// @route   PUT /api/assignments/:id
// @desc    Update an assignment
// @access  Private (Teacher/Admin)
router.put('/:id', protect, teacher, updateAssignment);

// @route   DELETE /api/assignments/:id
// @desc    Delete an assignment
// @access  Private (Teacher/Admin)
router.delete('/:id', protect, teacher, deleteAssignment);

// @route   GET /api/assignments/:id/submissions
// @desc    Get all submissions for an assignment
// @access  Private (Teacher/Admin)
router.get('/:id/submissions', protect, teacher, getAssignmentSubmissions);

// @route   POST /api/assignments/:id/submissions
// @desc    Submit an assignment
// @access  Private (Student)
router.post('/:id/submissions', protect, submitAssignment);

// @route   PUT /api/submissions/:id
// @desc    Grade a submission
// @access  Private (Teacher/Admin)
router.put('/submissions/:id', protect, teacher, gradeSubmission);

module.exports = router;
