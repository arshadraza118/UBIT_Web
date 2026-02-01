// backend/controllers/assignmentController.js
// --- 1. IMPORT DEPENDENCIES ---
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Course = require('../models/Course');
const User = require('../models/User');

// --- 2. CONTROLLER FUNCTIONS ---

// Get all assignments
const getAssignments = async (req, res) => {
  try {
    let query = {};
    const userRole = req.user.role.toLowerCase();
    
    // If user is a student, only show assignments for courses they are enrolled in
    if (userRole === 'student') {
      const courses = await Course.find({ students: req.user._id }).select('_id');
      const courseIds = courses.map(c => c._id);
      query = { courseId: { $in: courseIds } };
    } else if (userRole === 'teacher') {
      // If user is a teacher, ONLY show assignments for courses THEY teach
      const myCourses = await Course.find({ teacher: req.user._id }).select('_id');
      const myCourseIds = myCourses.map(c => c._id);
      query = { courseId: { $in: myCourseIds } };
    } else if (userRole !== 'admin') {
      // For any other non-admin role, show nothing by default for security
      query = { _id: null };
    }
    
    const assignments = await Assignment.find(query)
      .populate('courseId', 'title students teacher')
      .populate('submissions');
    
    // For students, add submission status
    if (req.user.role === 'student') {
      const submissions = await Submission.find({ studentId: req.user._id });
      const assignmentsWithStatus = assignments.map(assignment => {
        const submission = submissions.find(s => s.assignmentId.toString() === assignment._id.toString());
        return {
          ...assignment.toObject(),
          status: submission ? submission.status : 'pending',
          grade: submission ? submission.grade : null,
          feedback: submission ? submission.feedback : null,
          submittedAt: submission ? submission.submittedAt : null
        };
      });
      return res.json(assignmentsWithStatus);
    }

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// Get a single assignment by ID
const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('courseId', 'title');
    if (assignment) {
      res.json(assignment);
    } else {
      res.status(404).json({ message: 'Assignment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// Get all submissions for a specific assignment
const getAssignmentSubmissions = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if user is the teacher of the course
    const course = await Course.findById(assignment.courseId);
    if (req.user.role !== 'admin' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view submissions for this course' });
    }

    const submissions = await Submission.find({ assignmentId: req.params.id })
      .populate('studentId', 'name email');
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// Submit to an assignment
const submitAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const studentId = req.user._id;
    const { submissionText, submissionUrl } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const course = await Course.findById(assignment.courseId);
    const isEnrolled = course.students.some(id => id.equals(studentId));
    if (!isEnrolled) {
      return res.status(403).json({ message: 'You are not enrolled in the course for this assignment' });
    }

    let submission = await Submission.findOne({ assignmentId, studentId });

    if (submission) {
      submission.submissionText = submissionText || submission.submissionText;
      submission.submissionUrl = submissionUrl || submission.submissionUrl;
      submission.submittedAt = Date.now();
      submission.status = 'resubmitted';
      const updatedSubmission = await submission.save();
      res.json(updatedSubmission);
    } else {
      const newSubmission = await Submission.create({
        assignmentId,
        studentId,
        submissionText,
        submissionUrl,
      });
      
      // Link submission to assignment
      await Assignment.findByIdAndUpdate(assignmentId, {
        $push: { submissions: newSubmission._id }
      });
      
      res.status(201).json(newSubmission);
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// Grade an assignment submission
const gradeSubmission = async (req, res) => {
  try {
    const { grade, feedback, status } = req.body;
    const submissionId = req.params.id;

    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    const assignment = await Assignment.findById(submission.assignmentId);
    const course = await Course.findById(assignment.courseId);

    // Check if user is the teacher of the course
    if (req.user.role !== 'admin' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to grade submissions for this course' });
    }

    submission.grade = grade !== undefined ? grade : submission.grade;
    submission.feedback = feedback || submission.feedback;
    submission.status = status || submission.status;

    const updatedSubmission = await submission.save();
    res.json(updatedSubmission);

  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// Create a new assignment
const createAssignment = async (req, res) => {
  try {
    const { title, description, courseId, dueDate, maxScore, type, status } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is the teacher of the course
    if (req.user.role !== 'admin' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to create assignments for this course' });
    }

    const assignment = await Assignment.create({
      title,
      description,
      courseId,
      dueDate,
      maxScore,
      type,
      status: status || 'published'
    });

    // Add assignment to course
    await Course.findByIdAndUpdate(courseId, {
      $push: { assignments: assignment._id }
    });

    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// Update an assignment
const updateAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, maxScore, type, status } = req.body;
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const course = await Course.findById(assignment.courseId);
    // Check if user is the teacher of the course
    if (req.user.role !== 'admin' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update assignments for this course' });
    }

    assignment.title = title || assignment.title;
    assignment.description = description || assignment.description;
    assignment.dueDate = dueDate || assignment.dueDate;
    assignment.maxScore = maxScore || assignment.maxScore;
    assignment.type = type || assignment.type;
    assignment.status = status || assignment.status;

    const updatedAssignment = await assignment.save();
    res.json(updatedAssignment);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// Delete an assignment
const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (assignment) {
      const course = await Course.findById(assignment.courseId);
      // Check if user is the teacher of the course
      if (req.user.role !== 'admin' && course.teacher.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to delete assignments for this course' });
      }

      // Remove assignment from course
      await Course.findByIdAndUpdate(assignment.courseId, {
        $pull: { assignments: assignment._id }
      });
      
      // Delete all submissions for this assignment
      await Submission.deleteMany({ assignmentId: assignment._id });
      
      await assignment.deleteOne();
      res.json({ message: 'Assignment removed' });
    } else {
      res.status(404).json({ message: 'Assignment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// --- 3. EXPORT CONTROLLER FUNCTIONS ---
module.exports = {
  getAssignments,
  getAssignmentById,
  getAssignmentSubmissions,
  submitAssignment,
  gradeSubmission,
  createAssignment,
  updateAssignment,
  deleteAssignment,
};
