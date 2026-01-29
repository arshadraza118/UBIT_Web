const Project = require('../models/Project');

// @desc    Get all projects
// @route   GET /api/projects
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({})
      .populate('author', 'name avatar role')
      .sort({ stars: -1, createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new project
// @route   POST /api/projects
const createProject = async (req, res) => {
  try {
    const { title, description, githubUrl, demoUrl, tags, techStack, category } = req.body;
    const project = await Project.create({
      title,
      description,
      githubUrl,
      demoUrl,
      tags,
      techStack,
      category,
      author: req.user._id
    });
    const populated = await Project.findById(project._id).populate('author', 'name avatar role');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Star/Unstar project
// @route   PUT /api/projects/:id/star
const toggleStar = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isStarred = project.stars.includes(req.user._id);
    if (isStarred) {
      project.stars = project.stars.filter(id => id.toString() !== req.user._id.toString());
    } else {
      project.stars.push(req.user._id);
    }

    await project.save();
    res.json({ stars: project.stars });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProjects, createProject, toggleStar };
