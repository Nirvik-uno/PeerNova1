const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'SessionRequest', required: true, unique: true },
  skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, default: '', maxlength: 700 },
}, { timestamps: true });
module.exports = mongoose.model('Review', schema);
