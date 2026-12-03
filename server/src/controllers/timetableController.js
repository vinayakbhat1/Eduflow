const Timetable = require('../models/Timetable');

const ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

async function getTimetable(req, res) {
  const days = await Timetable.find().lean();
  days.sort((a, b) => ORDER.indexOf(a.day) - ORDER.indexOf(b.day));
  res.json(days);
}

module.exports = { getTimetable };
