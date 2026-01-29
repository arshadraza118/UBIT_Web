const express = require('express');
const router = express.Router();
const { getAnnouncements, createAnnouncement } = require('../controllers/announcementController');
const { protect, teacher } = require('../middleware/authMiddleware');

router.get('/', protect, getAnnouncements);
router.post('/', protect, teacher, createAnnouncement);

module.exports = router;
