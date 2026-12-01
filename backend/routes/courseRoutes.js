const router = require('express').Router();
const verifyJWT = require('../middleware/auth');
const authorize = require('../middleware/role');
const course = require('../controllers/courseController');
const lesson = require('../controllers/lessonController');
const quiz = require('../controllers/quizController');
const enrollment = require('../controllers/enrollmentController');

router.use(verifyJWT); // every course route is protected

router.get('/', course.listCourses);
router.get('/mine', authorize('instructor'), course.myCourses);
router.get('/all', authorize('admin'), course.allCourses);
router.post('/', authorize('instructor'), course.createCourse);

router.get('/:id', course.getCourse);
router.patch('/:id/status', authorize('admin'), course.updateStatus); // RBAC: admin only
router.post('/:id/modules', authorize('instructor'), course.addModule);
router.post('/:id/enroll', authorize('student'), enrollment.enroll);

router.route('/:id/lessons').get(lesson.listLessons).post(authorize('instructor'), lesson.createLesson);
router.route('/:id/quizzes').get(quiz.listCourseQuizzes).post(authorize('instructor'), quiz.createQuiz);

module.exports = router;
