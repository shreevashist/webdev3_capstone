const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: { type: String, required: [true, 'Question text is required'], trim: true },
  options: {
    type: [String],
    validate: [(v) => v.length >= 2, 'Each question needs at least 2 options'],
  },
  correctIndex: { type: Number, required: [true, 'Correct option index is required'], min: 0 },
});

const quizSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: [true, 'Quiz title is required'], trim: true },
    questions: {
      type: [questionSchema],
      validate: [(v) => v.length >= 1, 'A quiz needs at least 1 question'],
    },
  },
  { timestamps: true }
);

quizSchema.index({ course: 1 });

module.exports = mongoose.model('Quiz', quizSchema);
