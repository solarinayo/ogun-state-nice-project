const router = require('express').Router();

// TODO (task B8): create order from accepted quotation, list, status updates
// See docs/api-documentation.md

router.use((req, res) => res.status(501).json({ error: { message: 'Not implemented yet' } }));

module.exports = router;
