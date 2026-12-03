const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
  day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], required: true, unique: true },
  slots: [
    {
      time: { type: String, required: true },
      subject: { type: String, required: true },
      location: { type: String, required: true },
    },
  ],
});

module.exports = mongoose.model('Timetable', timetableSchema);
