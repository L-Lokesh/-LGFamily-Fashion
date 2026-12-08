const Message = require('../models/Message');
const Subscriber = require('../models/Subscriber');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const submitMessage = asyncHandler(async (req, res) => {
  const message = await Message.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Thank you for writing to us. Our team replies within one business day.',
    data: { _id: message._id },
  });
});

const subscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  if (!email) throw new ApiError(422, 'Email is required');
  await Subscriber.findOneAndUpdate(
    { email },
    { email, isActive: true, source: req.body.source || 'website' },
    { upsert: true, new: true, runValidators: true }
  );
  res.status(201).json({ success: true, message: 'You are on the list. Welcome to the family.' });
});

const adminListMessages = asyncHandler(async (req, res) => {
  const messages = await Message.find().sort({ createdAt: -1 });
  res.json({ success: true, messages });
});

const markMessageRead = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndUpdate(
    req.params.id,
    { isRead: Boolean(req.body.isRead) },
    { new: true }
  );
  if (!message) throw new ApiError(404, 'Message not found');
  res.json({ success: true, message });
});

const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) throw new ApiError(404, 'Message not found');
  res.json({ success: true, message: 'Message deleted' });
});

const adminListSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await Subscriber.find().sort({ createdAt: -1 });
  res.json({ success: true, subscribers });
});

const deleteSubscriber = asyncHandler(async (req, res) => {
  const subscriber = await Subscriber.findByIdAndDelete(req.params.id);
  if (!subscriber) throw new ApiError(404, 'Subscriber not found');
  res.json({ success: true, message: 'Subscriber removed' });
});

module.exports = {
  submitMessage,
  subscribe,
  adminListMessages,
  markMessageRead,
  deleteMessage,
  adminListSubscribers,
  deleteSubscriber,
};
