const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['class_cancelled', 'class_available', 'class_accepted'], required: true },
    forRole: { type: String, enum: ['student', 'teacher'], required: true },
    message: { type: String, required: true },
    offer: { type: mongoose.Schema.Types.ObjectId, ref: 'Offer' },
  },
  { timestamps: true }
);

notificationSchema.index({ forRole: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
