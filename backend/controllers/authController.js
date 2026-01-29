// authController.js - This file contains the business logic for authentication.

// --- 1. IMPORT DEPENDENCIES ---
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Helper function to generate a JWT token.
// The token is signed with a secret key and includes the user's ID as its payload.
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d' // The token will expire in 30 days
  });
};


// --- 2. CONTROLLER FUNCTIONS ---

/**
 * @desc    Authenticate user & get token (Login)
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
  // We get the email and password from the request body.
  const { email, password } = req.body;

  try {
    // We find the user in the database by their email (case-insensitive).
    const user = await User.findOne({ email: email.toLowerCase() });

    // If the user exists AND the entered password matches the stored hashed password...
    if (user && (await user.matchPassword(password))) {
      // We send back the user's information along with a freshly generated JWT token.
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        token: generateToken(user._id),
      });
    } else {
      // If the user doesn't exist or the password doesn't match, we send an error.
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get current user's profile
 * @route   GET /api/auth/user
 * @access  Private
 */
const getUser = async (req, res) => {
  // This is a protected route. The 'protect' middleware should have already
  // verified the token and attached the user document to the request object (req.user).
  const user = req.user;

  if (user) {
    // If the user is found, we send back their profile information.
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    });
  } else {
    // If for some reason the user is not found, we send a 404 error.
    res.status(404).json({ message: 'User not found' });
  }
};

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logout = (req, res) => {
  res.json({ message: 'User logged out successfully' });
};

/**
 * @desc    Forgot password
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  console.log(`(Mock) Sending password reset email to ${email}`);
  res.json({ message: 'Password reset email sent (mocked)' });
};

/**
 * @desc    Reset password
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
const resetPassword = async (req, res) => {
  const { email, newPassword, resetToken } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.password = newPassword;
  await user.save();

  res.json({ message: 'Password has been reset successfully' });
};


// --- 3. EXPORT CONTROLLER FUNCTIONS ---
module.exports = {
  login,
  logout,
  forgotPassword,
  resetPassword,
  getUser,
};