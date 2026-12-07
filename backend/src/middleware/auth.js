const jwt = require('jsonwebtoken');
const env = require('../config/env');
const db = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Requires a valid "Authorization: Bearer <token>" header.
// Sets req.user = { id, roles }.
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'Authentication required'));
  }
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: Number(payload.sub), roles: payload.roles || [] };
    next();
  } catch (err) {
    next(new ApiError(401, 'Invalid or expired token'));
  }
}

// Usage: router.post('/', authenticate, requireRole('equipment_owner', 'admin'), handler)
const requireRole =
  (...allowed) =>
  (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Authentication required'));
    if (!req.user.roles.some((r) => allowed.includes(r))) {
      return next(new ApiError(403, 'You do not have permission to do this'));
    }
    next();
  };

// Admin must approve a user before they can publish listings.
// Looks the status up in the database so an approval takes effect immediately.
const requireApproved = asyncHandler(async (req, res, next) => {
  const { rows } = await db.query('SELECT status FROM users WHERE id = $1', [
    req.user.id,
  ]);
  if (!rows[0] || rows[0].status !== 'approved') {
    throw new ApiError(403, 'Your account is awaiting admin approval');
  }
  next();
});

module.exports = { authenticate, requireRole, requireApproved };
