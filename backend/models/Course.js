const mongoose = require('mongoose');

// Modules are EMBEDDED: small, bounded, and always read together with the course
const moduleSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Module title is required'], trim: true },
  order: { type: Number, default: 1 },
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Course title is required'], trim: true, minlength: [3, 'Title is too short'] },
    description: { type: String, required: [true, 'Description is required'], trim: true, minlength: [10, 'Description is too short'] },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // relationship
    status: { type: String, enum: ['pending', 'approved', 'blocked'], default: 'pending' },
    modules: [moduleSchema],
  },
  { timestamps: true }
);

courseSchema.index({ status: 1, createdAt: -1 }); // fast listing of approved courses
courseSchema.index({ instructor: 1 });

module.exports = mongoose.model('Course', courseSchema);
