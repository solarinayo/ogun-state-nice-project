const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const ctrl = require('../controllers/ai.controller');

router.post(
  '/vendor-reply',
  authenticate,
  validate(ctrl.vendorReplySchema),
  asyncHandler(ctrl.vendorReply),
);

router.post(
  '/landing-help',
  validate(ctrl.landingHelpSchema),
  asyncHandler(ctrl.landingHelp),
);

module.exports = router;