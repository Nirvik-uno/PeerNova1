const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true, index: true },
  learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, trim: true, minlength: 8, maxlength: 1000 },
  preferredDate: { type: Date, default: null },
  scheduledDate: { type: Date, default: null },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'scheduled', 'in_progress', 'completed', 'cancelled'], default: 'pending', index: true },
  progressNote: { type: String, default: '', maxlength: 500 },
}, { timestamps: true });
schema.index({ learner: 1, createdAt: -1 });
schema.index({ mentor: 1, createdAt: -1 });
module.exports = mongoose.model('SessionRequest', schema);
