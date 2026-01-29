// authMiddleware.js - This file contains middleware to protect routes.

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// The 'protect' middleware function.
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        console.log("Protect: User not found for ID", decoded.id);
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }
      
      console.log(`Request: ${req.method} ${req.originalUrl} | User: ${req.user.email} | Role: ${req.user.role}`);
      return next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// The 'admin' middleware function.
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    const msg = `Not authorized as an admin (current role: ${req.user?.role})`;
    console.log(`Admin REJECT: User ${req.user?.email} with role ${req.user?.role} tried to access ${req.originalUrl}`);
    res.status(403).json({ message: msg });
  }
};

// The 'teacher' middleware function.
const teacher = (req, res, next) => {
  if (req.user && (req.user.role === 'teacher' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as a teacher or admin' });
  }
};

// The 'student' middleware function.
const student = (req, res, next) => {
  if (req.user && req.user.role === 'student') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as a student' });
  }
};

module.exports = { protect, admin, teacher, student };