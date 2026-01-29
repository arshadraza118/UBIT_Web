const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');

dotenv.config();

async function seedAttendance() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB...');

    const student = await User.findOne({ email: 'student@example.com' });
    const course = await Course.findOne({ title: 'Introduction to Web Development' });

    if (!student || !course) {
      console.log('Student or Course not found. Please run seeder.js -i first.');
      process.exit(1);
    }

    console.log('Clearing existing attendance...');
    await Attendance.deleteMany({ courseId: course._id });

    const dates = ['2025-01-20', '2025-01-21', '2025-01-22', '2025-01-23', '2025-01-24'];
    const statuses = ['present', 'present', 'late', 'absent', 'present'];

    for (let i = 0; i < dates.length; i++) {
      await Attendance.create({
        courseId: course._id,
        date: dates[i],
        records: [
          {
            studentId: student._id,
            status: statuses[i]
          }
        ]
      });
    }

    console.log('Attendance seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding attendance:', error);
    process.exit(1);
  }
}

seedAttendance();
