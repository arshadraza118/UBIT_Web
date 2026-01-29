const { Job, CareerEvent, CareerResource } = require('../models/Career');

// @desc    Get all career data
// @route   GET /api/career
const getCareerData = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    const events = await CareerEvent.find().sort({ date: 1 });
    const resources = await CareerResource.find().sort({ title: 1 });
    res.json({ jobs, events, resources });
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Add new Job
// @route   POST /api/career/jobs
const addJob = async (req, res) => {
  try {
    const job = await Job.create(req.body);
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new Event
// @route   POST /api/career/events
const addEvent = async (req, res) => {
  try {
    const event = await CareerEvent.create(req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new Resource
// @route   POST /api/career/resources
const addResource = async (req, res) => {
  try {
    const resource = await CareerResource.create(req.body);
    res.status(201).json(resource);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCareerData, addJob, addEvent, addResource };
