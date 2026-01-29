const Announcement = require('../models/Announcement');

// @desc    Get all announcements
// @route   GET /api/announcements
const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({})
      .populate('author', 'name role')
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Create announcement
// @route   POST /api/announcements
const createAnnouncement = async (req, res) => {
  try {
    const { title, content, category, courseId } = req.body;
    const announcement = await Announcement.create({
      title,
      content,
      category,
      author: req.user._id,
      courseId
    });
    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

module.exports = {
  getAnnouncements,
  createAnnouncement
};
