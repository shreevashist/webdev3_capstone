const router = require('express').Router();
const verifyJWT = require('../middleware/auth');
const authorize = require('../middleware/role');
const c = require('../controllers/enrollmentController');

router.use(verifyJWT, authorize('student'));

router.get('/my', c.myEnrollments);
router.get('/course/:courseId', c.getForCourse);
router.patch('/:id/complete/:lessonId', c.completeLesson);

module.exports = router;
