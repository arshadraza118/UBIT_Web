// Setting.js - This file defines the Mongoose schema for application-wide settings.

const mongoose = require('mongoose');

const SettingSchema = new mongoose.Schema({
  // The unique key for the setting (e.g., "siteName", "maintenanceMode").
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  // The value of the setting. 'Mixed' allows it to be a string, number, boolean, object, etc.
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  // A user-friendly name for the setting, for display in an admin UI.
  name: {
    type: String,
    required: true,
  },
  // A description of what the setting does.
  description: {
    type: String,
    default: '',
  },
  // A category to group related settings in the UI (e.g., "General", "Security").
  category: {
    type: String,
    default: 'General',
  },
  // A flag to determine if the setting can be changed via the API.
  editable: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true
});

module.exports = mongoose.model('Setting', SettingSchema);
