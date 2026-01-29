const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a project title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  githubUrl: {
    type: String,
    default: ''
  },
  demoUrl: {
    type: String,
    default: ''
  },
  tags: [String],
  techStack: [String],
  stars: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  category: {
    type: String,
    enum: ['Web', 'Mobile', 'AI/ML', 'Blockchain', 'Cybersecurity', 'Other'],
    default: 'Web'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Project', ProjectSchema);
