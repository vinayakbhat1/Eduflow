const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Offer = require('../src/models/Offer');
const Timetable = require('../src/models/Timetable');

let mongod;

async function connect() {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Offer.init(); // make sure the unique partial index exists before tests run
}

async function disconnect() {
  await mongoose.disconnect();
  await mongod.stop();
}

async function reset() {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
  await Timetable.create({ day: 'Monday', slots: [{ time: '08:30-09:30', subject: 'OOP JAVA', location: 'LT-01' }, { time: '09:30-10:30', subject: 'Math', location: 'LT-02' }] });
}

// Signs up + logs in, returns the JWT.
async function registerAndLogin(role, n = 1) {
  const email = `${role}${n}@test.com`;
  const body = { name: `${role} ${n}`, email, password: 'Password123!', role };
  if (role === 'teacher') body.inviteCode = 'teach-test';
  await request(app).post('/api/auth/signup').send(body).expect(201);
  const res = await request(app).post('/api/auth/login').send({ email, password: body.password }).expect(200);
  return res.body.token;
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, connect, disconnect, reset, registerAndLogin, auth };
