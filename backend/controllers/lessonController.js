const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getOwnedCourse, canAccessContent } = require('../utils/access');

// POST /api/courses/:id/lessons (instructor owner)
exports.createLesson = asyncHandler(async (req, res) => {
  const course = await getOwnedCourse(req.params.id, req.user);
  const { title, content, videoUrl, moduleId, order } = req.body;

  if (moduleId && !course.modules.id(moduleId)) throw new AppError('Module does not belong to this course', 400);

  const count = await Lesson.countDocuments({ course: course._id });
  const lesson = await Lesson.create({
    course: course._id,
    moduleId: moduleId || undefined,
    title,
    content,
    videoUrl,
    order: order || count + 1,
  });
  res.status(201).json({ success: true, lesson });
});

// GET /api/courses/:id/lessons (enrolled student, owner or admin)
exports.listLessons = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new AppError('Course not found', 404);
  if (!(await canAccessContent(course, req.user))) throw new AppError('Enrol in this course to view lessons', 403);

  const lessons = await Lesson.find({ course: course._id }).sort('order');
  res.json({ success: true, lessons });
});
