// userController.js - Business logic for user management

// --- 1. IMPORT DEPENDENCIES ---
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Helper function to generate a JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// --- 2. CONTROLLER FUNCTIONS ---

/**
 * @desc    Create/Register a new user
 * @route   POST /api/users
 * @access  Public
 */
const createUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ email: email.toLowerCase() });

    if (userExists) {
      return res
        .status(400)
        .json({ message: 'User with this email already exists' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    }
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(
        (val) => val.message
      );
      return res.status(400).json({
        message: 'Validation Error',
        errors: messages,
      });
    }

    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Private/Admin
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get user by ID
 * @route   GET /api/users/:id
 * @access  Private/Admin
 */
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Update a user
 * @route   PUT /api/users/:id
 * @access  Private/Admin
 */
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = (req.body.email || user.email).toLowerCase();
      user.role = req.body.role || user.role;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Delete a user
 * @route   DELETE /api/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      await user.deleteOne();
      res.json({ message: 'User removed successfully' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get all students
 * @route   GET /api/users/students
 * @access  Private (Admin/Teacher)
 */
const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get all faculty (teachers)
 * @route   GET /api/users/faculty
 * @access  Private/Admin
 */
const getFaculty = async (req, res) => {
  try {
    const faculty = await User.find({ role: 'teacher' }).select('-password');
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

const getTeacherStudents = async (req, res) => {
  try {
    const teacherId = req.user._id;
    // Find all courses taught by this teacher
    const Course = require('../models/Course');
    const courses = await Course.find({ teacher: teacherId }).populate('students', 'name email role');
    
    // Flatten students and collect unique ones
    const studentMap = new Map();
    courses.forEach(course => {
      if (course.students) {
        course.students.forEach(student => {
          const studentId = student._id.toString();
          if (!studentMap.has(studentId)) {
            studentMap.set(studentId, {
              _id: student._id,
              name: student.name,
              email: student.email,
              role: student.role,
              courses: [{ _id: course._id, title: course.title }]
            });
          } else {
            studentMap.get(studentId).courses.push({ _id: course._id, title: course.title });
          }
        });
      }
    });
    
    res.json(Array.from(studentMap.values()));
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/users/profile
 * @access  Private
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Update current user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      user.address = req.body.address || user.address;
      user.bio = req.body.bio || user.bio;
      user.department = req.body.department || user.department;
      user.avatar = req.body.avatar || user.avatar;
      
      if (user.role === 'teacher') {
        user.office = req.body.office || user.office;
        user.officeHours = req.body.officeHours || user.officeHours;
      }

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        phone: updatedUser.phone,
        department: updatedUser.department,
        address: updatedUser.address,
        office: updatedUser.office,
        officeHours: updatedUser.officeHours,
        bio: updatedUser.bio,
        avatar: updatedUser.avatar
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// --- 3. EXPORT CONTROLLER FUNCTIONS ---
module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getTeacherStudents,
  getStudents,
  getFaculty,
  getProfile,
  updateProfile,
};
