const router = require('express').Router();

// TODO (task B9): list mine, unread count, mark read
// Also add a shared helper (src/utils/notify.js) that bookings/quotations/orders call.

router.use((req, res) => res.status(501).json({ error: { message: 'Not implemented yet' } }));

module.exports = router;
