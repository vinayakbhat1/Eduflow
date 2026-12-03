const request = require('supertest');
const { app, connect, disconnect, reset, registerAndLogin, auth } = require('./helpers');

beforeAll(connect);
afterAll(disconnect);
beforeEach(reset);

const createOffer = (token, body = { subject: 'OOP JAVA', remarks: 'Medical appointment' }) =>
  request(app).post('/api/offers').set(auth(token)).send(body);

describe('creating offers', () => {
  test('student cannot create or list offers (403)', async () => {
    const student = await registerAndLogin('student');
    await createOffer(student).expect(403);
    await request(app).get('/api/offers').set(auth(student)).expect(403);
  });

  test('teacher can create an offer and students get a notification', async () => {
    const teacher = await registerAndLogin('teacher');
    const student = await registerAndLogin('student');

    const res = await createOffer(teacher).expect(201);
    expect(res.body.status).toBe('open');

    const notes = await request(app).get('/api/notifications').set(auth(student)).expect(200);
    expect(notes.body).toHaveLength(1);
    expect(notes.body[0].message).toMatch(/OOP JAVA/);
  });

  test('subject must exist in the timetable', async () => {
    const teacher = await registerAndLogin('teacher');
    await createOffer(teacher, { subject: 'Underwater Basket Weaving', remarks: 'Just testing' }).expect(400);
  });

  test('a teacher cannot have two open offers for the same subject', async () => {
    const teacher = await registerAndLogin('teacher');
    await createOffer(teacher).expect(201);
    await createOffer(teacher).expect(409);
  });

  test('HTML in remarks is stored as plain text, not executed by the API', async () => {
    const teacher = await registerAndLogin('teacher');
    const res = await createOffer(teacher, { subject: 'OOP JAVA', remarks: '<img src=x onerror=alert(1)>' }).expect(201);
    expect(res.body.remarks).toBe('<img src=x onerror=alert(1)>'); // React escapes this on render
  });
});

describe('accepting offers', () => {
  test('another teacher can accept; offer becomes accepted', async () => {
    const t1 = await registerAndLogin('teacher', 1);
    const t2 = await registerAndLogin('teacher', 2);
    const offer = (await createOffer(t1).expect(201)).body;

    const res = await request(app).post(`/api/offers/${offer._id}/accept`).set(auth(t2)).expect(200);
    expect(res.body.status).toBe('accepted');
    expect(res.body.acceptedByName).toBe('teacher 2');
  });

  test('teacher cannot accept their own offer (403)', async () => {
    const t1 = await registerAndLogin('teacher', 1);
    const offer = (await createOffer(t1).expect(201)).body;
    await request(app).post(`/api/offers/${offer._id}/accept`).set(auth(t1)).expect(403);
  });

  test('accepting twice returns 409', async () => {
    const t1 = await registerAndLogin('teacher', 1);
    const t2 = await registerAndLogin('teacher', 2);
    const t3 = await registerAndLogin('teacher', 3);
    const offer = (await createOffer(t1).expect(201)).body;

    await request(app).post(`/api/offers/${offer._id}/accept`).set(auth(t2)).expect(200);
    await request(app).post(`/api/offers/${offer._id}/accept`).set(auth(t3)).expect(409);
  });

  test('RACE: 5 teachers accept the same offer at once, exactly one wins', async () => {
    const owner = await registerAndLogin('teacher', 0);
    const rivals = await Promise.all([1, 2, 3, 4, 5].map((n) => registerAndLogin('teacher', n)));
    const offer = (await createOffer(owner).expect(201)).body;

    const results = await Promise.all(
      rivals.map((t) => request(app).post(`/api/offers/${offer._id}/accept`).set(auth(t)))
    );

    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([200, 409, 409, 409, 409]);

    const accepted = await request(app).get('/api/offers?status=accepted').set(auth(owner)).expect(200);
    expect(accepted.body).toHaveLength(1);
  });

  test('malformed or unknown id is handled cleanly', async () => {
    const t = await registerAndLogin('teacher');
    await request(app).post('/api/offers/not-an-id/accept').set(auth(t)).expect(400);
    await request(app).post('/api/offers/64b7f0f0f0f0f0f0f0f0f0f0/accept').set(auth(t)).expect(404);
  });
});

describe('withdrawing offers', () => {
  test('owner can withdraw; then nobody can accept it', async () => {
    const t1 = await registerAndLogin('teacher', 1);
    const t2 = await registerAndLogin('teacher', 2);
    const offer = (await createOffer(t1).expect(201)).body;

    await request(app).post(`/api/offers/${offer._id}/withdraw`).set(auth(t1)).expect(200);
    await request(app).post(`/api/offers/${offer._id}/accept`).set(auth(t2)).expect(409);
  });

  test('only the owner can withdraw (403)', async () => {
    const t1 = await registerAndLogin('teacher', 1);
    const t2 = await registerAndLogin('teacher', 2);
    const offer = (await createOffer(t1).expect(201)).body;
    await request(app).post(`/api/offers/${offer._id}/withdraw`).set(auth(t2)).expect(403);
  });

  test('after withdrawing, the same subject can be cancelled again', async () => {
    const t1 = await registerAndLogin('teacher', 1);
    const offer = (await createOffer(t1).expect(201)).body;
    await request(app).post(`/api/offers/${offer._id}/withdraw`).set(auth(t1)).expect(200);
    await createOffer(t1).expect(201);
  });
});
