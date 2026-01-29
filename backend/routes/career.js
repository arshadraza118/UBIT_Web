const express = require('express');
const router = express.Router();
const { getCareerData, addJob, addEvent, addResource } = require('../controllers/careerController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', protect, getCareerData);
router.post('/jobs', protect, admin, addJob);
router.post('/events', protect, admin, addEvent);
router.post('/resources', protect, admin, addResource);

module.exports = router;
