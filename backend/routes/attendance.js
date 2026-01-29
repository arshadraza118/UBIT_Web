const express = require('express');
const router = express.Router();
const { markAttendance, getAttendanceByDate, getStudentStats } = require('../controllers/attendanceController');
const { protect, teacher } = require('../middleware/authMiddleware');

// Health check
router.get('/health', (req, res) => res.json({ status: 'ok', version: 'v2' }));

// @route   POST /api/attendance
router.post('/', protect, teacher, markAttendance);

// @route   GET /api/attendance/student/:studentId
// Use regex to ensure :studentId is a 24-char hex string
router.get('/student/:studentId([0-9a-fA-F]{24})', protect, getStudentStats);

// @route   GET /api/attendance/:courseId/:date
// Use regex to ensure :courseId is a 24-char hex string
router.get('/:courseId([0-9a-fA-F]{24})/:date', protect, getAttendanceByDate);

module.exports = router;
