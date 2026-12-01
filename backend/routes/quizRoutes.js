const router = require('express').Router();
const verifyJWT = require('../middleware/auth');
const authorize = require('../middleware/role');
const c = require('../controllers/quizController');

router.use(verifyJWT);

router.get('/:id', c.getQuiz);
router.post('/:id/attempt', authorize('student'), c.submitAttempt);
router.get('/:id/attempts/my', authorize('student'), c.myAttempts);

module.exports = router;
