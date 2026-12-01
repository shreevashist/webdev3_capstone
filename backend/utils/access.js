const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('./AppError');

// Returns the course only if the logged-in user owns it
exports.getOwnedCourse = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Course not found', 404);
  if (String(course.instructor) !== String(user._id)) {
    throw new AppError('You can only manage your own courses', 403);
  }
  return course;
};

// Admin, owner, or an enrolled student (course must be approved for students)
exports.canAccessContent = async (course, user) => {
  if (user.role === 'admin') return true;
  if (String(course.instructor) === String(user._id)) return true;
  if (course.status !== 'approved') return false;
  return !!(await Enrollment.exists({ student: user._id, course: course._id }));
};
