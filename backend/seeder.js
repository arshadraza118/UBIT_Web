// seeder.js - This script populates the database with initial demo data.

// --- 1. IMPORT DEPENDENCIES ---
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs'); // For hashing passwords in seed data

// Load environment variables
dotenv.config();

// --- 2. IMPORT MODELS ---
const User = require('./models/User');
const Course = require('./models/Course');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');
const Result = require('./models/Result');
const Setting = require('./models/Setting');

// --- 3. DATABASE CONNECTION ---
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected (Seeder): ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to DB (Seeder): ${error.message}`);
    process.exit(1);
  }
};

// Connect to DB for the seeder script
connectDB();


// --- 4. DATA TO SEED ---

const importData = async () => {
  try {
    // --- CLEAR EXISTING DATA ---
    console.log('Clearing existing data...');
    await User.deleteMany();
    await Course.deleteMany();
    await Assignment.deleteMany();
    await Submission.deleteMany();
    await Result.deleteMany();
    await Setting.deleteMany();
    console.log('Existing data cleared!');

    // --- CREATE DEMO USERS ---
    console.log('Creating demo users...');
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123', // Will be hashed by pre-save hook
      role: 'admin'
    });

    const teacherUser = await User.create({
      name: 'Teacher Jane',
      email: 'teacher@example.com',
      password: 'password123',
      role: 'teacher'
    });

    const studentUser = await User.create({
      name: 'Student John',
      email: 'student@example.com',
      password: 'password123',
      role: 'student'
    });
    console.log('Demo users created!');

    // --- CREATE DEMO COURSE ---
    console.log('Creating demo course...');
    const demoCourse = await Course.create({
      title: 'Introduction to Web Development',
      description: 'Learn the fundamentals of building web applications.',
      teacher: teacherUser._id,
      students: [studentUser._id],
      assignments: []
    });
    console.log('Demo course created!');

    // --- CREATE DEMO ASSIGNMENT ---
    console.log('Creating demo assignment...');
    const demoAssignment = await Assignment.create({
      title: 'First Web Project',
      description: 'Build a simple static webpage.',
      courseId: demoCourse._id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Due in 7 days
      submissions: []
    });
    // Link assignment to course
    demoCourse.assignments.push(demoAssignment._id);
    await demoCourse.save();
    console.log('Demo assignment created and linked!');

    // --- CREATE DEMO SUBMISSION ---
    console.log('Creating demo submission...');
    const demoSubmission = await Submission.create({
      assignmentId: demoAssignment._id,
      studentId: studentUser._id,
      submissionText: 'My project is live at: https://my-web-project.com',
      submittedAt: new Date(),
      status: 'submitted'
    });
    // Link submission to assignment
    demoAssignment.submissions.push(demoSubmission._id);
    await demoAssignment.save();
    console.log('Demo submission created and linked!');

    // --- CREATE DEMO RESULT (for student) ---
    console.log('Creating demo result...');
    await Result.create({
      studentId: studentUser._id,
      grades: [
        {
          courseId: demoCourse._id,
          grade: 'A',
          credits: 3,
          semester: 'Fall 2023'
        }
      ],
      overallGPA: 4.0
    });
    console.log('Demo result created!');

    // --- CREATE DEMO SETTINGS ---
    console.log('Creating demo settings...');
    await Setting.create([
      {
        key: 'siteName',
        value: 'UniGrade Gateway',
        name: 'Site Name',
        description: 'The name of the application displayed in headers and titles.',
        category: 'General',
        editable: true,
      },
      {
        key: 'maintenanceMode',
        value: false,
        name: 'Maintenance Mode',
        description: 'Enable or disable maintenance mode for the application.',
        category: 'General',
        editable: true,
      },
      {
        key: 'adminEmail',
        value: 'support@unigrade.com',
        name: 'Admin Contact Email',
        description: 'Email address for administrative contact and support.',
        category: 'Contact',
        editable: true,
      }
    ]);
    console.log('Demo settings created!');


    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error importing data: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    console.log('Destroying all data...');
    await User.deleteMany();
    await Course.deleteMany();
    await Assignment.deleteMany();
    await Submission.deleteMany();
    await Result.deleteMany();
    await Setting.deleteMany();
    console.log('All data destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error destroying data: ${error.message}`);
    process.exit(1);
  }
};

// --- 5. RUN SCRIPT BASED ON ARGUMENT ---
// To import data: node seeder.js -i
// To destroy data: node seeder.js -d
if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
