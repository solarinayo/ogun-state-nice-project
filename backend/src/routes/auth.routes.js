const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const ctrl = require('../controllers/auth.controller');

router.post('/register', validate(ctrl.registerSchema), asyncHandler(ctrl.register));
router.post('/login', validate(ctrl.loginSchema), asyncHandler(ctrl.login));
router.post('/google', validate(ctrl.googleSchema), asyncHandler(ctrl.googleAuth));
router.get('/me', authenticate, asyncHandler(ctrl.me));

module.exports = router;
