const express = require('express');
const router = express.Router();

// Controllers & middleware
const { login, logout, forgotPassword, resetPassword, getUser, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/auth/login
router.post('/login', login);

// @route   POST /api/auth/logout
router.post('/logout', logout);

// @route   POST /api/auth/forgot-password
router.post('/forgot-password', forgotPassword);

// @route   POST /api/auth/reset-password
router.post('/reset-password', resetPassword);

// @route   GET /api/auth/user
router.get('/user', protect, getUser);

// @route   PUT /api/auth/change-password
router.put('/change-password', protect, changePassword);

module.exports = router;
