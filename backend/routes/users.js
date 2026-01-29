// users.js - Routes for user management

const express = require('express');
const router = express.Router();

const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getTeacherStudents,
  getStudents,
  getFaculty,
  getProfile,
  updateProfile
} = require('../controllers/userController');

const { protect, admin, teacher } = require('../middleware/authMiddleware');

// --- PROFILE ROUTES ---

// @route   GET /api/users/profile
router.get('/profile', protect, getProfile);

// @route   PUT /api/users/profile
router.put('/profile', protect, updateProfile);

// --- HELPER ROUTES ---

// @route   GET /api/users/students
router.get('/students', protect, teacher, getStudents);

// @route   GET /api/users/faculty
router.get('/faculty', protect, admin, getFaculty);

// @route   GET /api/users/teacher
router.get('/teacher', protect, teacher, getTeacherStudents);

// --- CORE ROUTES ---

// @route   POST /api/users
router.post('/', protect, admin, createUser);

// @route   GET /api/users
router.get('/', protect, teacher, getUsers);

// --- PARAMETER-BASED ROUTES ---
// We use a regex [0-9a-fA-F]{24} to ensure this only matches MongoDB ObjectIds.
// This prevents it from matching "students", "faculty", etc.

// @route   GET /api/users/:id
router.get('/:id([0-9a-fA-F]{24})', protect, admin, getUserById);

// @route   PUT /api/users/:id
router.put('/:id([0-9a-fA-F]{24})', protect, admin, updateUser);

// @route   DELETE /api/users/:id
router.delete('/:id([0-9a-fA-F]{24})', protect, admin, deleteUser);

module.exports = router;
