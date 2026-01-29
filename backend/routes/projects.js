const express = require('express');
const router = express.Router();
const { getProjects, createProject, toggleStar } = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getProjects);
router.post('/', protect, createProject);
router.put('/:id/star', protect, toggleStar);

module.exports = router;
