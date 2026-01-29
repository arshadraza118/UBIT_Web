const express = require('express');
const router = express.Router();

// Controllers & middleware
const {
  login,
  logout,
  forgotPassword,
  resetPassword,
  getUser
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// Routes
router.post('/login', login);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/user', protect, getUser);

module.exports = router;
