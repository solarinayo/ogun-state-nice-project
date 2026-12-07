const router = require('express').Router();
const { authenticate, requireRole } = require('../middleware/auth');

// Everything under /api/admin is admin-only.
router.use(authenticate, requireRole('admin'));

// TODO (task B10): users approve / suspend, listings approve / reject, dashboard counts
// See docs/api-documentation.md

router.use((req, res) => res.status(501).json({ error: { message: 'Not implemented yet' } }));

module.exports = router;
