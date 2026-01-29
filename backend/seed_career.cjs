const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { Job, CareerEvent, CareerResource } = require('./models/Career');

dotenv.config();

async function seedCareer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for career seeding...');

    await Job.deleteMany({});
    await CareerEvent.deleteMany({});
    await CareerResource.deleteMany({});

    await Job.create([
      {
        title: "Frontend Developer Intern",
        company: "Vite Solutions",
        location: "Remote / New York",
        type: "Internship",
        description: "Looking for a student who is passionate about React, Tailwind, and building modern UIs.",
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      },
      {
        title: "Systems Administrator",
        company: "University Network Services",
        location: "On Campus",
        type: "Part-time",
        description: "Maintain department servers and assist with networking infrastructure.",
        deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
      }
    ]);

    await CareerEvent.create([
      {
        title: "Engineering Networking Mixer",
        organizer: "Engineering Society",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        time: "5:00 PM - 8:00 PM",
        location: "Grand Hall, Faculty of Engineering",
        description: "Meet industry leaders from companies like Tesla, SpaceX, and Intel.",
        companies: ["Tesla", "SpaceX", "Intel", "IBM"]
      }
    ]);

    await CareerResource.create([
      {
        title: "Technical Interview Handbook",
        category: "Preparation",
        description: "A comprehensive guide to cracking the coding interview.",
        link: "https://www.techinterviewhandbook.org/"
      }
    ]);

    console.log('Career Portal seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding career:', error);
    process.exit(1);
  }
}

seedCareer();
