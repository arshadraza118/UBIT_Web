const express = require('express');
const router = express.Router();
const { getPosts, createPost, toggleLike, incrementViews } = require('../controllers/forumController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getPosts);
router.post('/', protect, createPost);
router.put('/:id/like', protect, toggleLike);
router.put('/:id/view', protect, incrementViews);

module.exports = router;
