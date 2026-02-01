const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const User = require('../models/User');
const Announcement = require('../models/Announcement');
const GeneralEvent = require('../models/GeneralEvent');
const Result = require('../models/Result');
const Setting = require('../models/Setting');

const getDashboardSummary = async (req, res) => {
  try {
    const role = req.user.role;
    const userId = req.user._id;

    // Initialize defaults
    let stats = [];
    let courses = [];
    let upcomingEvents = [];
    let announcements = [];

    // 1. Common Data: Announcements
    announcements = await Announcement.find({})
      .populate('author', 'name role')
      .sort({ createdAt: -1 })
      .limit(5);

    if (role === 'student') {
      const enrolledCourses = await Course.find({ students: userId }).populate('teacher', 'name');
      
      courses = await Promise.all(enrolledCourses.map(async (c) => {
        const total = c.assignments.length;
        const completed = total === 0 ? 0 : await Submission.countDocuments({ studentId: userId, assignmentId: { $in: c.assignments } });
        return { 
          _id: c._id, 
          title: c.title, 
          progress: total === 0 ? 0 : Math.round((completed / total) * 100),
          completed,
          total
        };
      }));

      const results = await Result.findOne({ studentId: userId });
      const assignments = await Assignment.find({ courseId: { $in: enrolledCourses.map(c => c._id) } });
      const submissions = await Submission.find({ studentId: userId, assignmentId: { $in: assignments.map(a => a._id) } });
      const pendingCount = assignments.length - submissions.length;

      stats = [
        { title: 'Enrolled Courses', value: enrolledCourses.length, description: 'Active', trend: { value: 0, isPositive: true } },
        { title: 'Current CGPA', value: results?.overallGPA || '0.00', trend: { value: 0, isPositive: true } },
        { title: 'Pending Tasks', value: pendingCount >= 0 ? pendingCount : 0, trend: { value: 0, isPositive: false } },
        { title: 'Attendance', value: '94%', trend: { value: 2, isPositive: true } }
      ];

      const generalEvents = await GeneralEvent.find({ $or: [{ courseId: { $in: enrolledCourses.map(c => c._id) } }, { courseId: null }] });
      upcomingEvents = [
        ...assignments.filter(a => new Date(a.dueDate) > new Date()).map(a => ({ id: a._id, title: a.title, start: a.dueDate, type: 'assignment' })),
        ...generalEvents.filter(e => new Date(e.date) > new Date()).map(e => ({ id: e._id, title: e.title, start: e.date, type: e.type }))
      ].sort((a, b) => new Date(a.start) - new Date(b.start)).slice(0, 5);

    } else if (role === 'teacher') {
      const taughtCourses = await Course.find({ teacher: userId });
      const totalStudents = await User.countDocuments({ role: 'student' });
      const assignments = await Assignment.find({ courseId: { $in: taughtCourses.map(c => c._id) } });
      
      const gradingCount = await Submission.countDocuments({ 
        assignmentId: { $in: assignments.map(a => a._id) },
        status: { $in: ['submitted', 'resubmitted'] }
      });

      stats = [
        { title: 'Your Courses', value: taughtCourses.length, trend: { value: 0, isPositive: true } },
        { title: 'Total Students', value: totalStudents, trend: { value: 5, isPositive: true } },
        { title: 'Needs Grading', value: gradingCount, trend: { value: 0, isPositive: false } },
        { title: 'Avg. Performance', value: 'B+', trend: { value: 1, isPositive: true } }
      ];

      courses = taughtCourses.map(c => ({ _id: c._id, title: c.title, total: c.students.length, completed: 0, progress: 0 }));
      
      const generalEvents = await GeneralEvent.find({ creator: userId });
      upcomingEvents = [
        ...assignments.filter(a => new Date(a.dueDate) > new Date()).map(a => ({ id: a._id, title: a.title, start: a.dueDate, type: 'assignment' })),
        ...generalEvents.filter(e => new Date(e.date) > new Date()).map(e => ({ id: e._id, title: e.title, start: e.date, type: e.type }))
      ].sort((a, b) => new Date(a.start) - new Date(b.start)).slice(0, 5);

    } else if (role === 'admin') {
      const studentCount = await User.countDocuments({ role: 'student' });
      const teacherCount = await User.countDocuments({ role: 'teacher' });
      const allCoursesCount = await Course.countDocuments();

      stats = [
        { title: 'Total Students', value: studentCount, trend: { value: 12, isPositive: true } },
        { title: 'Total Faculty', value: teacherCount, trend: { value: 2, isPositive: true } },
        { title: 'Total Courses', value: allCoursesCount, trend: { value: 4, isPositive: true } },
        { title: 'System Health', value: 'Optimal', trend: { value: 100, isPositive: true } }
      ];
    }

    res.json({ stats, courses, upcomingEvents, announcements });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSettings = async (req, res) => {
  try {
    const settings = await Setting.find({});
    const settingsObject = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});
    res.json(settingsObject);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

const updateSettings = async (req, res) => {
  try {
    const updates = req.body;
    const operations = [];

    for (const key in updates) {
      if (updates.hasOwnProperty(key)) {
        // Upsert logic: Update if exists, Create if doesn't
        operations.push({
          updateOne: {
            filter: { key: key },
            update: { 
              $set: { 
                value: updates[key],
                editable: true // Ensure user-added settings stay editable
              } 
            },
            upsert: true
          },
        });
      }
    }
    
    if (operations.length > 0) {
      await Setting.bulkWrite(operations);
    }
    
    const updatedSettings = await Setting.find({});
    const updatedSettingsObject = updatedSettings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});
    
    res.json(updatedSettingsObject);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

module.exports = {
  getDashboardSummary,
  getSettings,
  updateSettings,
};