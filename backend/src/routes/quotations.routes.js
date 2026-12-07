const router = require('express').Router();

// TODO (task B7): request quotation, supplier responds, buyer accepts / rejects
// See docs/api-documentation.md

router.use((req, res) => res.status(501).json({ error: { message: 'Not implemented yet' } }));

module.exports = router;
