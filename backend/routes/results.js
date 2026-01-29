// results.js - Routes for results & grades

const express = require('express');
const router = express.Router();

const { getResults, getAllResults, postGrade } = require('../controllers/resultController');
const { protect, teacher, admin } = require('../middleware/authMiddleware');

// @route   GET /api/results
// @desc    Get current user's results
// @access  Private/Student
router.get('/', protect, getResults);

// @route   GET /api/results/all
// @desc    Get all results
// @access  Private/Teacher/Admin
router.get('/all', protect, teacher, getAllResults);

// @route   POST /api/results/grade
// @desc    Post or update grade
// @access  Private/Teacher/Admin
router.post('/grade', protect, teacher, postGrade);

module.exports = router;
