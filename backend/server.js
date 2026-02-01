// backend/server.js

// --- 1. IMPORT DEPENDENCIES ---
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const path = require('path');

// Load environment variables from .env
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to the database
const connectDB = require('./config/db');

// --- 2. INITIALIZE THE APP ---
const app = express();
const PORT = process.env.PORT || 5001;

// --- 3. APPLY MIDDLEWARE ---
app.use(cors()); // Allow all origins for local development to prevent CORS errors
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Simple request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  if (req.method === 'POST') {
    console.log('Body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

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
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), port: PORT });
});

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
console.log('Attempting to connect to Database...');
connectDB();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`>>> BACKEND SERVER LOG <<<`);
  console.log(`Status: Running`);
  console.log(`Port: ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Database URI: ${process.env.MONGO_URI ? 'Defined' : 'MISSING'}`);
  console.log(`URL: http://127.0.0.1:${PORT}`);
  console.log(`--------------------------`);
});
