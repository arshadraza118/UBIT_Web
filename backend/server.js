// backend/server.js

// --- 1. IMPORT DEPENDENCIES ---
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');

// Load environment variables from .env
dotenv.config();

// Connect to the database
const connectDB = require('./config/db');

// --- 2. INITIALIZE THE APP ---
const app = express();
const PORT = process.env.PORT || 5000;

// --- 3. APPLY MIDDLEWARE ---
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// --- 4. IMPORT ROUTES ---
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const courseRoutes = require('./routes/courses');
const assignmentRoutes = require('./routes/assignments');
const resultRoutes = require('./routes/results');
const calendarRoutes = require('./routes/calendar');
const deadlineRoutes = require('./routes/deadlines');
const adminRoutes = require('./routes/admin');
const submissionRoutes = require('./routes/submissions');
const attendanceRoutes = require('./routes/attendance');
const announcementRoutes = require('./routes/announcements');
const forumRoutes = require('./routes/forum');
const messageRoutes = require('./routes/messages');
const taskRoutes = require('./routes/tasks');
const careerRoutes = require('./routes/career');
const aiRoutes = require('./routes/ai');
const notificationRoutes = require('./routes/notifications');
const projectRoutes = require('./routes/projects');

// --- 5. USE ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/deadlines', deadlineRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/projects', projectRoutes);

// --- 6. START THE SERVER ---
connectDB();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
