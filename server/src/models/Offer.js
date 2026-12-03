const mongoose = require('mongoose');

// An Offer is a cancelled class that another teacher can pick up.
// Lifecycle: open -> accepted | withdrawn   (terminal states never change again)
const offerSchema = new mongoose.Schema(
  {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdByName: { type: String, required: true },
    subject: { type: String, required: true, trim: true, maxlength: 100 },
    remarks: { type: String, required: true, trim: true, maxlength: 300 },
    status: { type: String, enum: ['open', 'accepted', 'withdrawn'], default: 'open' },
    acceptedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    acceptedByName: String,
    acceptedAt: Date,
  },
  { timestamps: true }
);

offerSchema.index({ status: 1, createdAt: -1 });

// A teacher cannot have two OPEN offers for the same subject.
// Enforced by the database, so it holds even under concurrent requests.
offerSchema.index(
  { createdBy: 1, subject: 1 },
  { unique: true, partialFilterExpression: { status: 'open' } }
);

module.exports = mongoose.model('Offer', offerSchema);
