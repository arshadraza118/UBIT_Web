const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');
const User = require('./models/User');
const Assignment = require('./models/Assignment');

dotenv.config();

async function debug() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected');

  const course = await Course.findOne().populate('teacher').populate('assignments').populate('students');
  console.log('--- Course Data ---');
  console.log(JSON.stringify(course, null, 2));
  
  process.exit();
}

debug();
