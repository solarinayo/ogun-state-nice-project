const router = require('express').Router();

// Every domain router is mounted here once, so developers working in parallel
// only edit their own route/controller files and never collide in this one.
router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'nice-api', time: new Date().toISOString() });
});

router.use('/auth', require('./auth.routes'));
router.use('/profiles', require('./profiles.routes'));
router.use('/equipment', require('./equipment.routes'));
router.use('/bookings', require('./bookings.routes'));
router.use('/materials', require('./materials.routes'));
router.use('/quotations', require('./quotations.routes'));
router.use('/orders', require('./orders.routes'));
router.use('/notifications', require('./notifications.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/payments', require('./payments.routes'));
router.use('/ai', require('./ai.routes'));

module.exports = router;
