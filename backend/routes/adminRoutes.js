const router = require('express').Router();
const verifyJWT = require('../middleware/auth');
const authorize = require('../middleware/role');
const c = require('../controllers/adminController');

router.use(verifyJWT, authorize('admin'));

router.get('/users', c.listUsers);
router.patch('/users/:id/block', c.setBlocked);

module.exports = router;
