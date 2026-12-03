const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { env, assertEnv } = require('./config/env');
const Timetable = require('./models/Timetable');
const User = require('./models/User');

const timetable = [
  { day: 'Monday', slots: [
    { time: '08:30-09:30', subject: 'Statistics Lab G1 / OOP Java G2', location: 'Computer Centre' },
    { time: '09:30-10:30', subject: 'Statistics Lab G1 / OOP Java G2', location: 'Computer Centre' },
    { time: '11:30-12:30', subject: 'ECO', location: 'LT-01' },
    { time: '12:30-01:30', subject: 'OOP JAVA', location: 'LT-02' } ] },
  { day: 'Tuesday', slots: [
    { time: '08:30-09:30', subject: 'OOP JAVA', location: 'LT-01' },
    { time: '09:30-10:30', subject: 'Math', location: 'LT-01' },
    { time: '11:30-12:30', subject: 'Statistics', location: 'LT-02' },
    { time: '01:30-02:30', subject: 'Mini Project', location: 'Computer Lab' } ] },
  { day: 'Wednesday', slots: [
    { time: '08:30-09:30', subject: 'Statistics', location: 'LT-01' },
    { time: '09:30-10:30', subject: 'Mini Project', location: 'Computer Lab' },
    { time: '10:30-11:30', subject: 'OOP JAVA', location: 'LT-02' } ] },
  { day: 'Thursday', slots: [
    { time: '08:30-09:30', subject: 'OOP JAVA', location: 'LT-02' },
    { time: '09:30-10:30', subject: 'Math', location: 'LT-01' } ] },
  { day: 'Friday', slots: [
    { time: '08:30-09:30', subject: 'Mini Project', location: 'Computer Lab' },
    { time: '09:30-10:30', subject: 'Statistics', location: 'LT-01' } ] },
];

async function seed() {
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed in production');
  assertEnv();
  await mongoose.connect(env.mongoUri);

  await Timetable.deleteMany({});
  await Timetable.insertMany(timetable);

  // Demo accounts for local development only.
  const password = await bcrypt.hash('Password123!', 10);
  const demo = [
    { name: 'Prof. Anu', email: 'anu@teacher.test', role: 'teacher' },
    { name: 'Mr. Vikas', email: 'vikas@teacher.test', role: 'teacher' },
    { name: 'Demo Student', email: 'student@student.test', role: 'student' },
  ];
  for (const u of demo) {
    await User.updateOne({ email: u.email }, { $setOnInsert: { ...u, password } }, { upsert: true });
  }

  console.log('Seeded timetable and demo users (password: Password123!)');
  await mongoose.disconnect();
}

seed().catch((e) => { console.error(e.message); process.exit(1); });
