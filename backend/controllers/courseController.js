const Course = require('../models/Course');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getOwnedCourse } = require('../utils/access');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// POST /api/courses (instructor)
exports.createCourse = asyncHandler(async (req, res) => {
  const { title, description, modules = [] } = req.body;
  const course = await Course.create({
    title,
    description,
    instructor: req.user._id,
    modules: modules
      .map((m) => (typeof m === 'string' ? m : m.title))
      .filter(Boolean)
      .map((t, i) => ({ title: t, order: i + 1 })),
  });
  res.status(201).json({ success: true, course });
});

// GET /api/courses?search=  -> approved courses only
exports.listCourses = asyncHandler(async (req, res) => {
  const filter = { status: 'approved' };
  if (req.query.search) filter.title = { $regex: escapeRegex(req.query.search), $options: 'i' };
  const courses = await Course.find(filter).populate('instructor', 'name').sort('-createdAt');
  res.json({ success: true, courses });
});

// GET /api/courses/mine (instructor)
exports.myCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id }).sort('-createdAt');
  res.json({ success: true, courses });
});

// GET /api/courses/all (admin)
exports.allCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find().populate('instructor', 'name email').sort('-createdAt');
  res.json({ success: true, courses });
});

// GET /api/courses/:id
exports.getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('instructor', 'name');
  if (!course) throw new AppError('Course not found', 404);

  const isOwner = String(course.instructor._id) === String(req.user._id);
  if (course.status !== 'approved' && !isOwner && req.user.role !== 'admin') {
    throw new AppError('Course not found', 404);
  }
  res.json({ success: true, course });
});

// PATCH /api/courses/:id/status (admin) - approve or block
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'blocked', 'pending'].includes(status)) {
    throw new AppError('Status must be approved, blocked or pending', 400);
  }
  const course = await Course.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!course) throw new AppError('Course not found', 404);
  res.json({ success: true, course });
});

// POST /api/courses/:id/modules (instructor owner)
exports.addModule = asyncHandler(async (req, res) => {
  const course = await getOwnedCourse(req.params.id, req.user);
  if (!req.body.title) throw new AppError('Module title is required', 400);
  course.modules.push({ title: req.body.title, order: course.modules.length + 1 });
  await course.save();
  res.status(201).json({ success: true, course });
});
