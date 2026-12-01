const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const progressOf = (done, total) => (total === 0 ? 0 : Math.min(100, Math.round((done / total) * 100)));

// POST /api/courses/:id/enroll (student)
exports.enroll = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course || course.status !== 'approved') throw new AppError('Course not available', 404);
  // duplicate enrolment -> unique index -> 409 from the error handler
  const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });
  res.status(201).json({ success: true, enrollment });
});

// GET /api/enrollments/my (student) - with progress per course
exports.myEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate('course', 'title description status')
    .sort('-createdAt');

  const courseIds = enrollments.filter((e) => e.course).map((e) => e.course._id);
  const totals = await Lesson.aggregate([
    { $match: { course: { $in: courseIds } } },
    { $group: { _id: '$course', total: { $sum: 1 } } },
  ]);
  const totalMap = Object.fromEntries(totals.map((t) => [String(t._id), t.total]));

  const data = enrollments
    .filter((e) => e.course)
    .map((e) => {
      const total = totalMap[String(e.course._id)] || 0;
      return {
        _id: e._id,
        course: e.course,
        completedCount: e.completedLessons.length,
        totalLessons: total,
        progress: progressOf(e.completedLessons.length, total),
      };
    });
  res.json({ success: true, enrollments: data });
});

// GET /api/enrollments/course/:courseId (student) -> enrollment or null
exports.getForCourse = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({ student: req.user._id, course: req.params.courseId });
  const totalLessons = await Lesson.countDocuments({ course: req.params.courseId });
  res.json({
    success: true,
    enrollment,
    totalLessons,
    progress: enrollment ? progressOf(enrollment.completedLessons.length, totalLessons) : 0,
  });
});

// PATCH /api/enrollments/:id/complete/:lessonId (student)
exports.completeLesson = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({ _id: req.params.id, student: req.user._id });
  if (!enrollment) throw new AppError('Enrollment not found', 404);

  const lesson = await Lesson.findById(req.params.lessonId);
  if (!lesson || String(lesson.course) !== String(enrollment.course)) {
    throw new AppError('Lesson does not belong to this course', 400);
  }

  const updated = await Enrollment.findByIdAndUpdate(
    enrollment._id,
    { $addToSet: { completedLessons: lesson._id } }, // never counts a lesson twice
    { new: true }
  );
  const totalLessons = await Lesson.countDocuments({ course: enrollment.course });
  res.json({
    success: true,
    enrollment: updated,
    totalLessons,
    progress: progressOf(updated.completedLessons.length, totalLessons),
  });
});
