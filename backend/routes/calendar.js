// calendar.js - Routes for calendar & events

const express = require('express');
const router = express.Router();

const { getCalendarEvents, createCalendarEvent, deleteCalendarEvent } = require('../controllers/calendarController');
const { protect, teacher } = require('../middleware/authMiddleware');

// @route   GET /api/calendar/events
// @desc    Get calendar events for user
// @access  Private
router.get('/events', protect, getCalendarEvents);

// @route   POST /api/calendar/events
// @desc    Create a calendar event
// @access  Private/Teacher/Admin
router.post('/events', protect, teacher, createCalendarEvent);

// @route   DELETE /api/calendar/events/:id
// @desc    Delete a calendar event
// @access  Private/Teacher/Admin
router.delete('/events/:id', protect, teacher, deleteCalendarEvent);

module.exports = router;
