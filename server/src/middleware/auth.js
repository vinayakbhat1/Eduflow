const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

// Verifies a JWT and loads the user. Shared by REST and Socket.IO.
async function userFromToken(token) {
  if (!token) throw new HttpError(401, 'Authentication required');
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
  const user = await User.findById(payload.id);
  if (!user) throw new HttpError(401, 'User no longer exists');
  return user;
}

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    req.user = await userFromToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

// Role is read from the DB record, never from anything the client sends.
const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new HttpError(403, 'You are not allowed to do this'));

module.exports = { authenticate, requireRole, userFromToken };
