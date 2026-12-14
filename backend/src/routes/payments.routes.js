const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const ctrl = require('../controllers/payments.controller');

router.post(
  '/paystack/initialize',
  authenticate,
  validate(ctrl.initializeSchema),
  asyncHandler(ctrl.initializePaystack),
);

module.exports = router;