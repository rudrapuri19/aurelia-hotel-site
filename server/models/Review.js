const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  guestName: { type: String, required: true },
  guestLocation: { type: String, default: 'India' },
  roomCategory: { type: String, default: 'Luxury Suite' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, default: 'Unforgettable Stay' },
  comment: { type: String, required: true },
  approved: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
