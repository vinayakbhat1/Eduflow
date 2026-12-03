const request = require('supertest');
const { app, connect, disconnect, reset, registerAndLogin, auth } = require('./helpers');

beforeAll(connect);
afterAll(disconnect);
beforeEach(reset);

describe('auth', () => {
  test('student can sign up and log in', async () => {
    const token = await registerAndLogin('student');
    const res = await request(app).get('/api/auth/me').set(auth(token)).expect(200);
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.password).toBeUndefined();
  });

  test('teacher signup without invite code is rejected', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Sneaky', email: 'sneaky@test.com', password: 'Password123!', role: 'teacher' })
      .expect(403);
  });

  test('teacher signup with wrong invite code is rejected', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Sneaky', email: 'sneaky@test.com', password: 'Password123!', role: 'teacher', inviteCode: 'nope' })
      .expect(403);
  });

  test('duplicate email returns 409', async () => {
    await registerAndLogin('student');
    await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Again', email: 'student1@test.com', password: 'Password123!', role: 'student' })
      .expect(409);
  });

  test('weak password is rejected with 400', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Weak', email: 'weak@test.com', password: '123', role: 'student' })
      .expect(400);
  });

  test('wrong password gives the same 401 as unknown email', async () => {
    await registerAndLogin('student');
    const wrong = await request(app).post('/api/auth/login').send({ email: 'student1@test.com', password: 'WrongPass1!' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'ghost@test.com', password: 'WrongPass1!' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  test('protected routes need a valid token', async () => {
    await request(app).get('/api/notifications').expect(401);
    await request(app).get('/api/notifications').set(auth('garbage')).expect(401);
  });
});
