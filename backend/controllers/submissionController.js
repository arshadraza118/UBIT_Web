// submissionController.js - This file contains the logic for handling submissions.

// --- 1. IMPORT DEPENDENCIES ---
const Submission = require('../models/Submission');
const User = require('../models/User');

// --- 2. CONTROLLER FUNCTIONS ---

/**
 * @desc    Get a specific submission by its ID
 * @route   GET /api/submissions/:id
 * @access  Private/Admin
 */
const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).populate('studentId', 'name email'); // Populate student details
    if (submission) {
      res.json(submission);
    } else {
      res.status(404).json({ message: 'Submission not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Grade a student's submission
 * @route   PUT /api/submissions/:id
 * @access  Private/Teacher
 */
const gradeSubmission = async (req, res) => {
  try {
    const { grade, feedback, status } = req.body;
    const submissionId = req.params.id;

    const submission = await Submission.findById(submissionId);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Update submission fields
    submission.grade = grade !== undefined ? grade : submission.grade;
    submission.feedback = feedback !== undefined ? feedback : submission.feedback;
    submission.status = status !== undefined ? status : submission.status; // e.g., 'graded', 'resubmitted'

    const updatedSubmission = await submission.save();
    res.json(updatedSubmission);

  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// --- 3. EXPORT CONTROLLER FUNCTIONS ---
module.exports = {
  getSubmissionById,
  gradeSubmission,
};
