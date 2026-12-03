const mongoose = require('mongoose');
const { z } = require('zod');
const Offer = require('../models/Offer');
const Notification = require('../models/Notification');
const Timetable = require('../models/Timetable');
const HttpError = require('../utils/HttpError');
const { emitToRole } = require('../sockets');

const createOfferSchema = z.object({
  subject: z.string().trim().min(1).max(100),
  remarks: z.string().trim().min(3).max(300),
});

function checkId(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid offer id');
}

// Persist notifications, then push each one to its role room.
async function notify(app, items) {
  const saved = await Notification.insertMany(items);
  saved.forEach((n) => emitToRole(app, n.forRole, 'notification:new', n));
}

async function createOffer(req, res) {
  const { subject, remarks } = req.body;

  // The subject must exist in the real timetable, not just be any string.
  if (!(await Timetable.exists({ 'slots.subject': subject }))) {
    throw new HttpError(400, 'Subject is not in the timetable');
  }

  // Unique partial index (createdBy + subject while open) throws 11000 -> 409 if duplicated.
  const offer = await Offer.create({
    createdBy: req.user._id,
    createdByName: req.user.name,
    subject,
    remarks,
  });

  emitToRole(req.app, 'teacher', 'offer:created', offer);
  await notify(req.app, [
    { type: 'class_cancelled', forRole: 'student', offer: offer._id, message: `Class cancelled: ${subject}. Reason: ${remarks}` },
    { type: 'class_available', forRole: 'teacher', offer: offer._id, message: `${req.user.name} cancelled ${subject}. Can you take it?` },
  ]);

  res.status(201).json(offer);
}

const STATUSES = ['open', 'accepted', 'withdrawn'];

async function listOffers(req, res) {
  const status = req.query.status || 'open';
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
  const offers = await Offer.find({ status }).sort({ createdAt: -1 }).limit(50);
  res.json(offers);
}

async function acceptOffer(req, res) {
  const { id } = req.params;
  checkId(id);

  // ONE atomic operation: "if it is still open and not mine, mark it accepted".
  // MongoDB applies this to a single document atomically, so when two teachers race,
  // exactly one matches the filter and the other gets null. No read-then-write gap.
  const offer = await Offer.findOneAndUpdate(
    { _id: id, status: 'open', createdBy: { $ne: req.user._id } },
    { $set: { status: 'accepted', acceptedBy: req.user._id, acceptedByName: req.user.name, acceptedAt: new Date() } },
    { new: true }
  );

  if (!offer) {
    // Only runs on failure, to give the caller the right reason.
    const existing = await Offer.findById(id);
    if (!existing) throw new HttpError(404, 'Offer not found');
    if (existing.createdBy.equals(req.user._id)) throw new HttpError(403, 'You cannot accept your own offer');
    throw new HttpError(409, `Offer is no longer available (${existing.status})`);
  }

  emitToRole(req.app, 'teacher', 'offer:updated', offer);
  await notify(req.app, [
    { type: 'class_accepted', forRole: 'student', offer: offer._id, message: `${offer.subject} will now be taken by ${req.user.name}` },
    { type: 'class_accepted', forRole: 'teacher', offer: offer._id, message: `${req.user.name} accepted ${offer.subject} from ${offer.createdByName}` },
  ]);

  res.json(offer);
}

async function withdrawOffer(req, res) {
  const { id } = req.params;
  checkId(id);

  const offer = await Offer.findOneAndUpdate(
    { _id: id, status: 'open', createdBy: req.user._id },
    { $set: { status: 'withdrawn' } },
    { new: true }
  );

  if (!offer) {
    const existing = await Offer.findById(id);
    if (!existing) throw new HttpError(404, 'Offer not found');
    if (!existing.createdBy.equals(req.user._id)) throw new HttpError(403, 'Not your offer');
    throw new HttpError(409, `Offer is already ${existing.status}`);
  }

  emitToRole(req.app, 'teacher', 'offer:updated', offer);
  await notify(req.app, [
    { type: 'class_accepted', forRole: 'student', offer: offer._id, message: `${offer.subject} is back on: the cancellation was withdrawn` },
  ]);

  res.json(offer);
}

module.exports = { createOffer, listOffers, acceptOffer, withdrawOffer, createOfferSchema };
