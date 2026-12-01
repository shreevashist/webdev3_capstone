const router = require('express').Router();
const verifyJWT = require('../middleware/auth');
const authorize = require('../middleware/role');
const c = require('../controllers/analyticsController');

router.get('/instructor', verifyJWT, authorize('instructor'), c.instructorAnalytics);

module.exports = router;
