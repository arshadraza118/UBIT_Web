const express = require('express');
const router = express.Router();
const { processChat } = require('../controllers/AIController');
const { protect } = require('../middleware/authMiddleware');

router.post('/chat', protect, processChat);

module.exports = router;
