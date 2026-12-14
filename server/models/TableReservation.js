const mongoose = require('mongoose');

const tableReservationSchema = new mongoose.Schema({
  reservationId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  guestName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  guests: { type: Number, required: true, min: 1, max: 20 },
  diningArea: {
    type: String,
    enum: ['Saffron & Stone Main Hall', 'Poolside Terrace', 'Private Chef Lounge', 'Rooftop Sky Deck'],
    default: 'Saffron & Stone Main Hall',
  },
  specialRequests: { type: String, default: '' },
  status: { type: String, enum: ['Confirmed', 'Cancelled'], default: 'Confirmed' },
}, { timestamps: true });

module.exports = mongoose.model('TableReservation', tableReservationSchema);
