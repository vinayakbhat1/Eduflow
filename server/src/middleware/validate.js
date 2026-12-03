const HttpError = require('../utils/HttpError');

// validate(zodSchema) parses req.body, strips unknown fields and rejects bad input with 400.
module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ');
    return next(new HttpError(400, message));
  }
  req.body = result.data;
  next();
};
