const mongoose = require('mongoose');

// Lessons are REFERENCED: content can be large and the list is unbounded
const lessonSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    moduleId: { type: mongoose.Schema.Types.ObjectId }, // _id of an embedded module in Course
    title: { type: String, required: [true, 'Lesson title is required'], trim: true },
    content: { type: String, required: [true, 'Lesson content is required'] },
    videoUrl: { type: String, trim: true, default: '' },
    order: { type: Number, default: 1 },
  },
  { timestamps: true }
);

lessonSchema.index({ course: 1, order: 1 });

module.exports = mongoose.model('Lesson', lessonSchema);
