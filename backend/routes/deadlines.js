// deadlines.js - Routes for upcoming deadlines

const express = require('express');
const router = express.Router();

const { getUpcomingDeadlines } = require('../controllers/calendarController');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/deadlines
// @desc    Get upcoming deadlines for user
// @access  Private
router.get('/', protect, getUpcomingDeadlines);

module.exports = router;
