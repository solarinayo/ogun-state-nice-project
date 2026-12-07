const router = require('express').Router();

// TODO (task B5): request, list, accept / reject / cancel / confirm / start / complete
// Overlaps are blocked by the database exclusion constraint (see database/schema.sql)
// and surface as HTTP 409 through middleware/error.js.

router.use((req, res) => res.status(501).json({ error: { message: 'Not implemented yet' } }));

module.exports = router;
