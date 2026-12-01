const router = require('express').Router();
const c = require('../controllers/authController');
const verifyJWT = require('../middleware/auth');

router.post('/register', c.register);
router.post('/login', c.login);
router.post('/refresh', c.refresh);
router.post('/logout', verifyJWT, c.logout);
router.get('/me', verifyJWT, c.me);

module.exports = router;
