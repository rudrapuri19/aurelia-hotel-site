const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  category: {
    type: String,
    required: true,
    enum: ['Standard Room', 'Deluxe Room', 'Executive Room', 'Premium Room', 'Family Suite', 'Luxury Suite'],
  },
  description: { type: String, required: true },
  shortDescription: { type: String, default: '' },
  pricePerNight: { type: Number, required: true, min: 0 },
  maxOccupancy: { type: Number, required: true, min: 1 },
  bedType: { type: String, required: true },
  sizeSqFt: { type: Number, required: true },
  viewType: { type: String, default: 'Garden & Courtyard View' },
  amenities: [{ type: String }],
  images: [{ type: String }],
  totalRooms: { type: Number, required: true, default: 5, min: 1 },
  status: { type: String, enum: ['Available', 'Maintenance', 'Occupied'], default: 'Available' },
  featured: { type: Boolean, default: false },
  rating: { type: Number, default: 4.8 },
  reviewCount: { type: Number, default: 12 },
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
