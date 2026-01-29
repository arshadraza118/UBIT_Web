// submissions.js - Routes for submissions

const express = require('express');
const router = express.Router();

const { getSubmissionById, gradeSubmission } = require('../controllers/submissionController');
const { protect, teacher } = require('../middleware/authMiddleware');

// @route   GET /api/submissions/:id
// @desc    Get a specific submission
// @access  Private/Teacher
router.get('/:id', protect, teacher, getSubmissionById);

// @route   PUT /api/submissions/:id
// @desc    Grade a submission
// @access  Private/Teacher
router.put('/:id', protect, teacher, gradeSubmission);

module.exports = router;
