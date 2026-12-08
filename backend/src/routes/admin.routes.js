const router = require('express').Router();
const { authenticate, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const ctrl = require('../controllers/admin.controller');

router.use(authenticate, requireRole('admin'));

router.get('/counts', asyncHandler(ctrl.dashboardCounts));
router.get('/applications', asyncHandler(ctrl.listApplications));
router.patch('/applications/:userId', asyncHandler(ctrl.reviewApplication));

module.exports = router;