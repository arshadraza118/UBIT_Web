// admin.js - Admin routes

const express = require('express');
const router = express.Router();

const { getSettings, updateSettings, getDashboardSummary } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// @route   GET /api/admin/summary
// @desc    Get dashboard summary data
// @access  Private
router.get('/summary', protect, getDashboardSummary);

// @route   GET /api/admin/settings
// @desc    Get app-wide settings
// @access  Private/Admin
router.get('/settings', protect, admin, getSettings);

// @route   PUT /api/admin/settings
// @desc    Update app-wide settings
// @access  Private/Admin
router.put('/settings', protect, admin, updateSettings);

module.exports = router;
