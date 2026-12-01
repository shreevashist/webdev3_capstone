const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  answers: [Number],
  score: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 1 },
  submittedAt: { type: Date, default: Date.now },
});

attemptSchema.index({ quiz: 1, student: 1 });

module.exports = mongoose.model('Attempt', attemptSchema);
