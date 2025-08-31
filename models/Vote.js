const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  date: { type: String, required: true }
}, { timestamps: true });

// one vote per student per day
voteSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);