const router = require('express').Router();

// TODO (task B6): material categories, listings CRUD, search, supplier profile
// See docs/api-documentation.md

router.use((req, res) => res.status(501).json({ error: { message: 'Not implemented yet' } }));

module.exports = router;
