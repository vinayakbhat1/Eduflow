require('dotenv').config();

const env = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  teacherInviteCode: process.env.TEACHER_INVITE_CODE,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};

// Fail fast at boot instead of failing on the first login request.
function assertEnv() {
  const missing = ['MONGO_URI', 'JWT_SECRET'].filter((k) => !process.env[k]);
  if (missing.length) throw new Error(`Missing env vars: ${missing.join(', ')}`);
}

module.exports = { env, assertEnv };
