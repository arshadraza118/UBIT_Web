// courses.js - Routes for courses

const express = require('express');
const router = express.Router();

const { 
  getCourses, 
  getCourseById, 
  getCourseAnnouncements, 
  getCourseAssignments, 
  getCourseProgress,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudents
} = require('../controllers/courseController');

const { protect, admin, teacher } = require('../middleware/authMiddleware');

// @route   GET /api/courses
// @desc    Get all courses
// @access  Private
router.get('/', protect, getCourses);

// @route   POST /api/courses
// @desc    Create a course
// @access  Private/Admin
router.post('/', protect, admin, createCourse);

// @route   GET /api/courses/:id
// @desc    Get course details
// @access  Private
router.get('/:id', protect, getCourseById);

// @route   PUT /api/courses/:id
// @desc    Update course
// @access  Private/Admin/Teacher
router.put('/:id', protect, teacher, updateCourse);

// @route   DELETE /api/courses/:id
// @desc    Delete course
// @access  Private/Admin
router.delete('/:id', protect, admin, deleteCourse);

// @route   POST /api/courses/:id/enroll
// @desc    Enroll students in course
// @access  Private/Admin
router.post('/:id/enroll', protect, admin, enrollStudents);

// @route   GET /api/courses/:id/announcements
// @desc    Get course announcements
// @access  Private
router.get('/:id/announcements', protect, getCourseAnnouncements);

// @route   GET /api/courses/:id/assignments
// @desc    Get course assignments
// @access  Private
router.get('/:id/assignments', protect, getCourseAssignments);

// @route   GET /api/courses/:id/progress
// @desc    Get user's progress in course
// @access  Private
router.get('/:id/progress', protect, getCourseProgress);

module.exports = router;
