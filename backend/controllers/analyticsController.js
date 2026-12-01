const mongoose = require('mongoose');
const Course = require('../models/Course');
const Attempt = require('../models/Attempt');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/analytics/instructor (instructor)
exports.instructorAnalytics = asyncHandler(async (req, res) => {
  const instructorId = new mongoose.Types.ObjectId(req.user._id);

  // Aggregation 1: enrolments per course
  const enrollmentsPerCourse = await Course.aggregate([
    { $match: { instructor: instructorId } },
    { $lookup: { from: 'enrollments', localField: '_id', foreignField: 'course', as: 'enrollments' } },
    { $project: { _id: 1, title: 1, status: 1, totalEnrollments: { $size: '$enrollments' } } },
    { $sort: { totalEnrollments: -1 } },
  ]);

  // Aggregation 2: average quiz score per quiz
  const averageQuizScores = await Attempt.aggregate([
    { $lookup: { from: 'quizzes', localField: 'quiz', foreignField: '_id', as: 'quiz' } },
    { $unwind: '$quiz' },
    { $lookup: { from: 'courses', localField: 'quiz.course', foreignField: '_id', as: 'course' } },
    { $unwind: '$course' },
    { $match: { 'course.instructor': instructorId } },
    {
      $group: {
        _id: '$quiz._id',
        quizTitle: { $first: '$quiz.title' },
        courseTitle: { $first: '$course.title' },
        attempts: { $sum: 1 },
        averageScore: { $avg: '$score' },
        averagePercentage: { $avg: { $multiply: [{ $divide: ['$score', '$total'] }, 100] } },
      },
    },
    {
      $project: {
        quizTitle: 1,
        courseTitle: 1,
        attempts: 1,
        averageScore: { $round: ['$averageScore', 2] },
        averagePercentage: { $round: ['$averagePercentage', 1] },
      },
    },
    { $sort: { courseTitle: 1 } },
  ]);

  res.json({ success: true, enrollmentsPerCourse, averageQuizScores });
});
