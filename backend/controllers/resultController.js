// resultController.js - This file contains the logic for fetching academic results.

// --- 1. IMPORT DEPENDENCIES ---
const Result = require('../models/Result');
const Course = require('../models/Course');
const Notification = require('../models/Notification');

/**
 * @desc    Get the academic results for the logged-in student
 * @route   GET /api/results
 * @access  Private/Student
 */
const getResults = async (req, res) => {
  try {
    // The 'protect' middleware gives us the logged-in user's ID.
    const studentId = req.user._id;

    // Find the result document that belongs to the logged-in student.
    // We use .populate() to replace the courseId in the grades array
    // with the actual course title, making the data more useful for the frontend.
    const results = await Result.findOne({ studentId }).populate(
      'grades.courseId',
      'title'
    );

    if (results) {
      // Calculate Skill Matrix based on grades
      const skills = {
        Logic: 0,
        Algorithms: 0,
        Frontend: 0,
        Backend: 0,
        Systems: 0,
        'AI/ML': 0
      };

      const skillMapping = {
        'Introduction to Web Development': ['Frontend', 'Backend'],
        'Data Structures': ['Logic', 'Algorithms'],
        'Algorithms': ['Algorithms', 'Logic'],
        'Database Systems': ['Backend'],
        'Operating Systems': ['Systems'],
        'Artificial Intelligence': ['AI/ML', 'Logic'],
        'Software Engineering': ['Backend', 'Logic']
      };

      const gradeToScore = {
        'A+': 100, 'A': 95, 'A-': 85,
        'B+': 80, 'B': 75, 'B-': 70,
        'C+': 65, 'C': 60, 'D': 50, 'F': 0
      };

      const counts = { Logic: 0, Algorithms: 0, Frontend: 0, Backend: 0, Systems: 0, 'AI/ML': 0 };

      results.grades.forEach(g => {
        const courseTitle = g.courseId.title;
        const score = gradeToScore[g.grade] || 0;
        const mappedSkills = skillMapping[courseTitle] || ['Logic'];

        mappedSkills.forEach(s => {
          skills[s] += score;
          counts[s] += 1;
        });
      });

      // Normalize scores (average) and ensure a minimum base for visual appeal
      const finalMatrix = Object.keys(skills).map(name => ({
        subject: name,
        A: counts[name] > 0 ? Math.round(skills[name] / counts[name]) : 20, // Base level 20
        fullMark: 100
      }));

      res.json({ ...results.toObject(), skillMatrix: finalMatrix });
    } else {
      // If no result document exists for this student, send a 404.
      res.status(404).json({ message: 'No results found for this student' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get all results
 * @route   GET /api/results/all
 * @access  Private/Admin/Teacher
 */
const getAllResults = async (req, res) => {
  try {
    const results = await Result.find({})
      .populate('studentId', 'name email')
      .populate('grades.courseId', 'title');
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Post or update a grade for a student
 * @route   POST /api/results/grade
 * @access  Private/Teacher/Admin
 */
const postGrade = async (req, res) => {
  try {
    const { studentId, courseId, grade, credits, semester } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Authorization check: Only assigned teacher or admin
    if (req.user.role.toLowerCase() !== 'admin' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to post grades for this course' });
    }

    let result = await Result.findOne({ studentId });

    if (!result) {
      result = new Result({
        studentId,
        grades: [{ courseId, grade, credits, semester }],
      });
    } else {
      const existingGradeIndex = result.grades.findIndex(
        (g) => g.courseId.toString() === courseId
      );
      if (existingGradeIndex > -1) {
        result.grades[existingGradeIndex] = { courseId, grade, credits, semester };
      } else {
        result.grades.push({ courseId, grade, credits, semester });
      }
    }

    await result.save();

    // Create Notification for student
    await Notification.create({
      user: studentId,
      title: 'New Grade Posted',
      message: `Your final grade for ${course.title} has been posted: ${grade}`,
      type: 'success',
      link: '/results'
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// --- 3. EXPORT CONTROLLER FUNCTIONS ---
module.exports = {
  getResults,
  getAllResults,
  postGrade,
};
