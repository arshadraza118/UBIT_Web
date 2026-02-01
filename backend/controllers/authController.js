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
  
  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  console.log(`Login attempt for email: [${email}]`);

  try {
    // We find the user in the database by their email (case-insensitive).
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      console.log(`User not found for email: ${email}`);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // If the user exists AND the entered password matches the stored hashed password...
    const isMatch = await user.matchPassword(password);
    console.log(`Password match for ${email}: ${isMatch}`);

    if (isMatch) {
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
    console.error('Login error:', error);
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
  
  if (!email) {
    return res.status(400).json({ message: 'Please provide email' });
  }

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
  try {
    const { email, newPassword, resetToken } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ message: 'Please provide email and new password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Change password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide old and new password' });
    }

    const user = await User.findById(req.user._id);

    if (user && (await user.matchPassword(oldPassword))) {
      user.password = newPassword;
      await user.save();
      res.json({ message: 'Password updated successfully' });
    } else {
      res.status(401).json({ message: 'Invalid current password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


  

  

  // --- 3. EXPORT CONTROLLER FUNCTIONS ---

  module.exports = {

    login,

    logout,

    forgotPassword,

    resetPassword,

    getUser,

    changePassword,

  };

  