const ApiError = require('../utils/ApiError');

// Usage: router.post('/', validate(zodSchema), handler)
// source can be 'body', 'query' or 'params'.
const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      }));
      return next(new ApiError(400, 'Validation failed', details));
    }
    req[source] = result.data;
    next();
  };

module.exports = validate;
