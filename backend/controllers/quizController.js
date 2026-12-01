const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getOwnedCourse, canAccessContent } = require('../utils/access');

// Never send correct answers to students
const hideAnswers = (quiz) => {
  const q = quiz.toObject();
  q.questions = q.questions.map(({ correctIndex, ...rest }) => rest);
  return q;
};

// POST /api/courses/:id/quizzes (instructor owner)
exports.createQuiz = asyncHandler(async (req, res) => {
  const course = await getOwnedCourse(req.params.id, req.user);
  const { title, questions } = req.body;

  if (!Array.isArray(questions) || questions.length === 0) throw new AppError('Add at least one question', 400);
  for (const q of questions) {
    if (!Array.isArray(q.options) || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
      throw new AppError('Each question needs options and a valid correctIndex', 400);
    }
  }

  const quiz = await Quiz.create({ course: course._id, title, questions });
  res.status(201).json({ success: true, quiz });
});

// GET /api/courses/:id/quizzes -> list (title + question count)
exports.listCourseQuizzes = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new AppError('Course not found', 404);
  if (!(await canAccessContent(course, req.user))) throw new AppError('Enrol in this course to view quizzes', 403);

  const quizzes = await Quiz.find({ course: course._id });
  res.json({
    success: true,
    quizzes: quizzes.map((q) => ({ _id: q._id, title: q.title, questionCount: q.questions.length })),
  });
});

// GET /api/quizzes/:id
exports.getQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new AppError('Quiz not found', 404);
  const course = await Course.findById(quiz.course);
  if (!(await canAccessContent(course, req.user))) throw new AppError('Enrol in this course to take this quiz', 403);

  const isOwner = String(course.instructor) === String(req.user._id);
  res.json({ success: true, quiz: isOwner ? quiz : hideAnswers(quiz) });
});

// POST /api/quizzes/:id/attempt (student) - automatic grading on the server
exports.submitAttempt = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new AppError('Quiz not found', 404);

  const enrolled = await Enrollment.exists({ student: req.user._id, course: quiz.course });
  if (!enrolled) throw new AppError('Enrol in this course to take this quiz', 403);

  const { answers } = req.body;
  if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
    throw new AppError(`Provide exactly ${quiz.questions.length} answers`, 400);
  }

  const results = quiz.questions.map((q, i) => answers[i] === q.correctIndex);
  const score = results.filter(Boolean).length;
  const total = quiz.questions.length;

  const attempt = await Attempt.create({ student: req.user._id, quiz: quiz._id, answers, score, total });
  res.status(201).json({
    success: true,
    attempt,
    score,
    total,
    percentage: Math.round((score / total) * 100),
    results,
  });
});

// GET /api/quizzes/:id/attempts/my (student)
exports.myAttempts = asyncHandler(async (req, res) => {
  const attempts = await Attempt.find({ quiz: req.params.id, student: req.user._id }).sort('-submittedAt');
  res.json({ success: true, attempts });
});
