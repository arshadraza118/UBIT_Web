const ForumPost = require('../models/ForumPost');

// @desc    Get all forum posts
// @route   GET /api/forum
const getPosts = async (req, res) => {
  try {
    const posts = await ForumPost.find({})
      .populate('author', 'name role')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Create forum post
// @route   POST /api/forum
const createPost = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;
    const post = await ForumPost.create({
      title,
      content,
      category,
      tags,
      author: req.user._id
    });
    const populatedPost = await ForumPost.findById(post._id).populate('author', 'name role');
    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Like/Unlike post
// @route   PUT /api/forum/:id/like
const toggleLike = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const isLiked = post.likes.includes(req.user._id);
    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ likes: post.likes });
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Increment views
// @route   PUT /api/forum/:id/view
const incrementViews = async (req, res) => {
  try {
    await ForumPost.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ message: 'View updated' });
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

module.exports = {
  getPosts,
  createPost,
  toggleLike,
  incrementViews
};
