const Attendance = require('../models/Attendance');
const Course = require('../models/Course');

// @desc    Mark or update attendance
// @route   POST /api/attendance
const markAttendance = async (req, res) => {
  try {
    const { courseId, date, records } = req.body;

    // Check if record exists for this date/course
    let attendance = await Attendance.findOne({ courseId, date });

    if (attendance) {
      attendance.records = records;
      await attendance.save();
    } else {
      attendance = await Attendance.create({
        courseId,
        date,
        records
      });
    }

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Get attendance for a course on a specific date
// @route   GET /api/attendance/:courseId/:date
const getAttendanceByDate = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    const attendance = await Attendance.findOne({ 
      courseId: req.params.courseId, 
      date: req.params.date 
    });
    res.json(attendance || { records: [] });
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Get attendance stats for a student
// @route   GET /api/attendance/student/:studentId
const getStudentStats = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const allAttendance = await Attendance.find({ 'records.studentId': studentId });
    
    // Logic to calculate percentages per course
    const stats = {};
    
    allAttendance.forEach(record => {
      const courseId = record.courseId.toString();
      if (!stats[courseId]) {
        stats[courseId] = { total: 0, present: 0 };
      }
      
      const studentRecord = record.records.find(r => r.studentId.toString() === studentId);
      stats[courseId].total += 1;
      if (studentRecord.status === 'present' || studentRecord.status === 'late') {
        stats[courseId].present += 1;
      }
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

module.exports = {
  markAttendance,
  getAttendanceByDate,
  getStudentStats
};
