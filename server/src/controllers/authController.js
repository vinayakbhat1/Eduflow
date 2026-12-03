const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { env } = require('../config/env');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

const signupSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72), // bcrypt ignores bytes after 72
  role: z.enum(['student', 'teacher']),
  inviteCode: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

// Used so a login for an unknown email takes as long as a real one (no timing leak).
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

const signToken = (user) => jwt.sign({ id: user._id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role });

async function signup(req, res) {
  const { name, email, password, role, inviteCode } = req.body;

  // Anyone could previously pick "teacher". Now teachers need the invite code.
  if (role === 'teacher' && (!env.teacherInviteCode || inviteCode !== env.teacherInviteCode)) {
    throw new HttpError(403, 'Invalid teacher invite code');
  }

  if (await User.findOne({ email })) throw new HttpError(409, 'Email already registered');

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed, role });
  res.status(201).json({ message: 'Account created', user: publicUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  const ok = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Invalid email or password');

  res.json({ token: signToken(user), user: publicUser(user) });
}

const me = (req, res) => res.json({ user: publicUser(req.user) });

module.exports = { signup, login, me, signupSchema, loginSchema };
