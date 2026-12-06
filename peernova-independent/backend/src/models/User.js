const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 70 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, default: null, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  branch: { type: String, default: '', trim: true, maxlength: 100 },
  year: { type: String, default: '', trim: true, maxlength: 40 },
  bio: { type: String, default: '', trim: true, maxlength: 500 },
  avatarUrl: { type: String, default: '' },
  needsPasswordSetup: { type: Boolean, default: false },
}, { timestamps: true });
userSchema.index({ name: 'text', email: 'text' });
module.exports = mongoose.model('User', userSchema);
