// Runs before each test file: sets env BEFORE the app is imported.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.TEACHER_INVITE_CODE = 'teach-test';
