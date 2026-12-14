const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  title: { type: String, required: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  discountPercent: { type: Number, required: true, min: 1, max: 70 },
  maxDiscount: { type: Number, default: 10000 },
  minNights: { type: Number, default: 1 },
  validUntil: { type: Date, required: true },
  description: { type: String, required: true },
  badge: { type: String, default: 'Limited Offer' },
  image: { type: String, required: true },
  active: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Offer', offerSchema);
