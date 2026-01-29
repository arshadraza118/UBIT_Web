const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  type: { type: String, enum: ['Internship', 'Full-time', 'Part-time'], default: 'Full-time' },
  description: { type: String, required: true },
  requirements: [String],
  deadline: { type: Date, required: true },
  link: { type: String, default: '#' }
}, { timestamps: true });

const CareerEventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  organizer: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, required: true },
  companies: [String]
}, { timestamps: true });

const CareerResourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  link: { type: String, default: '#' }
}, { timestamps: true });

const Job = mongoose.model('Job', JobSchema);
const CareerEvent = mongoose.model('CareerEvent', CareerEventSchema);
const CareerResource = mongoose.model('CareerResource', CareerResourceSchema);

module.exports = { Job, CareerEvent, CareerResource };
