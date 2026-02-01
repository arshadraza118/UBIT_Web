// courseController.js - This file contains the business logic for course management.

// --- 1. IMPORT DEPENDENCIES ---
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const User = require('../models/User');

// --- 2. CONTROLLER FUNCTIONS ---

/**
 * @desc    Get all courses (filtered by user role)
 * @route   GET /api/courses
 * @access  Private
 */
const getCourses = async (req, res) => {
  try {
    let query = {};
    const { includeProgress } = req.query;
    const userRole = req.user.role.toLowerCase();
    
    if (userRole === 'teacher') {
      query = { teacher: req.user._id };
    } else if (userRole === 'student') {
      query = { students: req.user._id };
    }

    let courses = await Course.find(query).populate('teacher', 'name email');
    
    if (includeProgress === 'true') {
      const coursesWithProgress = await Promise.all(courses.map(async (course) => {
        const totalAssignments = course.assignments.length;
        if (totalAssignments === 0) {
          return { ...course.toObject(), progress: 0, completed: 0, total: 0 };
        }
        
        if (req.user.role.toLowerCase() === 'student') {
          // Student progress: their own submissions
          const completedAssignments = await Submission.countDocuments({
            studentId: req.user._id,
            assignmentId: { $in: course.assignments },
          });
          
          return {
            ...course.toObject(),
            progress: Math.round((completedAssignments / totalAssignments) * 100),
            completed: completedAssignments,
            total: totalAssignments
          };
        } else if (req.user.role.toLowerCase() === 'teacher') {
          // Teacher progress: average completion across all students
          const studentCount = course.students.length;
          if (studentCount === 0) {
            return { ...course.toObject(), progress: 0, completed: 0, total: totalAssignments };
          }

          // Count all submissions for all students in this course's assignments
          const totalSubmissions = await Submission.countDocuments({
            studentId: { $in: course.students },
            assignmentId: { $in: course.assignments }
          });

          const possibleSubmissions = studentCount * totalAssignments;
          const classProgress = Math.round((totalSubmissions / possibleSubmissions) * 100);

          return {
            ...course.toObject(),
            progress: classProgress,
            completed: totalSubmissions,
            total: possibleSubmissions
          };
        }
        return course.toObject();
      }));
      return res.json(coursesWithProgress);
    }

    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Enroll students in a course
 * @route   POST /api/courses/:id/enroll
 * @access  Private/Admin
 */
const enrollStudents = async (req, res) => {
  try {
    const { studentIds } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Add students if they are not already enrolled
    const newStudents = studentIds.filter(id => !course.students.includes(id));
    course.students.push(...newStudents);
    
    await course.save();
    
    const populatedCourse = await Course.findById(course._id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.json(populatedCourse);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students', 'name email avatar')
      .populate('assignments', 'title description dueDate status');

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Authorization check
    const isTeacher = course.teacher._id.toString() === req.user._id.toString();
    const isEnrolled = course.students.some(s => s._id.toString() === req.user._id.toString());
    
    if (req.user.role !== 'admin' && !isTeacher && !isEnrolled) {
      return res.status(403).json({ message: 'Not authorized to view this course' });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get all announcements for a specific course
 * @route   GET /api/courses/:id/announcements
 * @access  Private
 */
const getCourseAnnouncements = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const announcements = [
      {
        _id: 'anno1',
        title: 'Welcome to the Course!',
        content: 'We are excited to have you. Please review the syllabus.',
        date: new Date(new Date().setDate(new Date().getDate() - 7)),
      },
      {
        _id: 'anno2',
        title: 'Assignment 1 Released',
        content: 'The first assignment is now available under the "Assignments" tab.',
        date: new Date(new Date().setDate(new Date().getDate() - 2)),
      },
    ];

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get all assignments for a specific course
 * @route   GET /api/courses/:id/assignments
 * @access  Private
 */
const getCourseAssignments = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Authorization check
    const isTeacher = course.teacher.toString() === req.user._id.toString();
    const isEnrolled = course.students.some(id => id.toString() === req.user._id.toString());
    
    if (req.user.role !== 'admin' && !isTeacher && !isEnrolled) {
      return res.status(403).json({ message: 'Not authorized to view assignments for this course' });
    }

    const assignments = await Assignment.find({ courseId: req.params.id });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get the current user's progress for a specific course
 * @route   GET /api/courses/:id/progress
 * @access  Private
 */
const getCourseProgress = async (req, res) => {
  try {
    const studentId = req.user._id;

    const course = await Course.findById(req.params.id).select('assignments');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    const totalAssignments = course.assignments.length;

    if (totalAssignments === 0) {
      return res.json({ progress: 0, completed: 0, total: 0 });
    }

    const completedAssignments = await Submission.countDocuments({
      studentId: studentId,
      assignmentId: { $in: course.assignments },
    });

    const progressPercentage = (completedAssignments / totalAssignments) * 100;

    res.json({
      progress: Math.round(progressPercentage),
      completed: completedAssignments,
      total: totalAssignments,
    });
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};


/**
 * @desc    Create a new course
 * @route   POST /api/courses
 * @access  Private/Admin
 */
const createCourse = async (req, res) => {
  try {
    const { title, description, teacher, program, shift, section } = req.body;

    const course = await Course.create({
      title,
      description,
      teacher,
      program,
      shift,
      section,
      students: [],
      assignments: []
    });

    const populatedCourse = await Course.findById(course._id).populate('teacher', 'name email');
    res.status(201).json(populatedCourse);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Update a course
 * @route   PUT /api/courses/:id
 * @access  Private/Admin/Teacher
 */
const updateCourse = async (req, res) => {
  try {
    const { title, description, teacher, students, program, shift, section } = req.body;
    const course = await Course.findById(req.params.id);

    if (course) {
      // Check if user is the teacher of the course
      if (req.user.role !== 'admin' && course.teacher.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this course' });
      }

      course.title = title || course.title;
      course.description = description || course.description;
      course.teacher = teacher || course.teacher;
      course.students = students || course.students;
      course.program = program || course.program;
      course.shift = shift || course.shift;
      course.section = section || course.section;

      const updatedCourse = await course.save();
      const populatedCourse = await Course.findById(updatedCourse._id)
        .populate('teacher', 'name email')
        .populate('students', 'name email');
        
      res.json(populatedCourse);
    } else {
      res.status(404).json({ message: 'Course not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Delete a course
 * @route   DELETE /api/courses/:id
 * @access  Private/Admin
 */
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (course) {
      await course.deleteOne();
      res.json({ message: 'Course removed' });
    } else {
      res.status(404).json({ message: 'Course not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// --- 3. EXPORT CONTROLLER FUNCTIONS ---
module.exports = {
  getCourses,
  getCourseById,
  getCourseAnnouncements,
  getCourseAssignments,
  getCourseProgress,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudents,
};