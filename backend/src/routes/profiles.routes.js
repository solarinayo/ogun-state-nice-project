const router = require('express').Router();

// TODO (task B2): GET /me, PUT /me, GET /:id  -- see docs/api-documentation.md

router.use((req, res) => res.status(501).json({ error: { message: 'Not implemented yet' } }));

module.exports = router;
