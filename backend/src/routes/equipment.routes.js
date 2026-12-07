const router = require('express').Router();

// TODO (tasks B3, B4): categories, listings CRUD, search + filters, images
// See docs/api-documentation.md

router.use((req, res) => res.status(501).json({ error: { message: 'Not implemented yet' } }));

module.exports = router;
