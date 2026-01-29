// calendarController.js - This file contains the logic for calendar and deadline events.

// --- 1. IMPORT DEPENDENCIES ---
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const GeneralEvent = require('../models/GeneralEvent');

// --- 2. CONTROLLER FUNCTIONS ---

/**
 * @desc    Get all calendar events for the logged-in user
 * @route   GET /api/calendar/events
 * @access  Private
 */
const getCalendarEvents = async (req, res) => {
  try {
    let userCourses;
    if (req.user.role === 'student') {
      userCourses = await Course.find({ students: req.user._id }).select('_id');
    } else if (req.user.role === 'teacher') {
      userCourses = await Course.find({ teacher: req.user._id }).select('_id');
    } else { // Admin
      userCourses = await Course.find({}).select('_id');
    }

    const courseIds = userCourses.map(course => course._id);

    // 1. Fetch Assignments
    const assignments = await Assignment.find({ courseId: { $in: courseIds } })
      .populate('courseId', 'title');

    const assignmentEvents = assignments.map(assignment => ({
      id: assignment._id,
      title: `${assignment.courseId.title}: ${assignment.title}`,
      start: assignment.dueDate,
      end: assignment.dueDate,
      allDay: true,
      type: 'assignment'
    }));

    // 2. Fetch General Events (Holidays, Meetings, etc)
    // For students/teachers, show events for their courses + general events (no courseId)
    // For admins, show all
    let eventQuery = {};
    if (req.user.role !== 'admin') {
      eventQuery = {
        $or: [
          { courseId: { $in: courseIds } },
          { courseId: { $exists: false } },
          { courseId: null }
        ]
      };
    }

    const generalEvents = await GeneralEvent.find(eventQuery);
    const formattedGeneral = generalEvents.map(e => ({
      id: e._id,
      title: e.title,
      start: e.date,
      end: e.date,
      allDay: true,
      type: e.type
    }));

    res.json([...assignmentEvents, ...formattedGeneral]);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Create a general calendar event
 * @route   POST /api/calendar/events
 * @access  Private/Teacher/Admin
 */
const createCalendarEvent = async (req, res) => {
  try {
    const { title, date, type, description, courseId } = req.body;
    const event = await GeneralEvent.create({
      title,
      date,
      type,
      description,
      courseId,
      creator: req.user._id
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Delete a general calendar event
 * @route   DELETE /api/calendar/events/:id
 * @access  Private/Teacher/Admin
 */
const deleteCalendarEvent = async (req, res) => {
  try {
    const event = await GeneralEvent.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Only creator or admin can delete
    if (event.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();
    res.json({ message: 'Event removed' });
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get upcoming deadlines for the logged-in user
 * @route   GET /api/deadlines
 * @access  Private
 */
const getUpcomingDeadlines = async (req, res) => {
  try {
    // Get the courses the user is associated with.
    let userCourses;
    if (req.user.role === 'student') {
      userCourses = await Course.find({ students: req.user._id }).select('_id');
    } else if (req.user.role === 'teacher') {
      userCourses = await Course.find({ teacher: req.user._id }).select('_id');
    } else { // Admin
      userCourses = await Course.find({}).select('_id');
    }

    const courseIds = userCourses.map(course => course._id);

    // Find all assignments for those courses that are due in the future.
    const now = new Date();
    const upcoming = await Assignment.find({
      courseId: { $in: courseIds },
      dueDate: { $gte: now } // $gte means "greater than or equal to"
    })
    .sort({ dueDate: 'asc' }) // Sort by the nearest due date first.
    .limit(10) // Limit to the next 10 upcoming deadlines.
    .populate('courseId', 'title');

    res.json(upcoming);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};


// --- 3. EXPORT CONTROLLER FUNCTIONS ---
module.exports = {
  getCalendarEvents,
  getUpcomingDeadlines,
  createCalendarEvent,
  deleteCalendarEvent,
};
