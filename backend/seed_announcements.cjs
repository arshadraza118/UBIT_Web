const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Announcement = require('./models/Announcement');

dotenv.config();

async function seedAnnouncements() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for announcement seeding...');

    const admin = await User.findOne({ role: 'admin' });
    const teacher = await User.findOne({ role: 'teacher' });

    if (!admin || !teacher) {
      console.log('Admin or Teacher not found. Run seeder.js -i first.');
      process.exit(1);
    }

    await Announcement.deleteMany({});

    const announcements = [
      {
        title: 'Welcome to Spring Semester 2025',
        content: 'We are excited to welcome all students and faculty back to campus. Please review the new health and safety guidelines on the university portal.',
        category: 'department',
        author: admin._id
      },
      {
        title: 'Midterm Exam Schedule Released',
        content: 'The midterm examination schedule for all undergraduate courses is now available in the Calendar section. Exams will commence from March 10th.',
        category: 'department',
        author: admin._id
      },
      {
        title: 'New AI Workshop this Weekend',
        content: 'Join us for a hands-on workshop on Large Language Models and their applications in software engineering. Registration is free for all CS students.',
        category: 'event',
        author: teacher._id
      }
    ];

    await Announcement.insertMany(announcements);
    console.log('Announcements seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding announcements:', error);
    process.exit(1);
  }
}

seedAnnouncements();
