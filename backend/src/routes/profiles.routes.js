const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const ctrl = require('../controllers/profiles.controller');

router.get('/me/application', authenticate, asyncHandler(ctrl.getMyApplication));
router.put('/me/application/compliance', authenticate, asyncHandler(ctrl.updateMyCompliance));
router.post('/me/application/submit', authenticate, asyncHandler(ctrl.submitMyApplication));

module.exports = router;