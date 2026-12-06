const mongoose = require('mongoose');
const skillSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 20, maxlength: 1500 },
  category: { type: String, required: true, trim: true, maxlength: 60, index: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'All levels'], default: 'All levels' },
  mode: { type: String, enum: ['Online', 'In person', 'Flexible'], default: 'Flexible' },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true });
skillSchema.index({ title: 'text', description: 'text', category: 'text' });
module.exports = mongoose.model('Skill', skillSchema);
