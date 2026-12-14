const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  roomName: { type: String, required: true },
  roomCategory: { type: String, required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  nights: { type: Number, required: true, min: 1 },
  guests: { type: Number, required: true, min: 1 },
  roomsBooked: { type: Number, required: true, default: 1, min: 1 },
  guestInfo: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    specialRequests: { type: String, default: '' },
  },
  addOns: [{
    name: String,
    price: Number,
  }],
  pricing: {
    roomRate: { type: Number, required: true },
    roomCharges: { type: Number, required: true },
    taxes: { type: Number, required: true },
    serviceCharge: { type: Number, required: true },
    addOnsTotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: '' },
    totalAmount: { type: Number, required: true },
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled', 'Rejected'],
    default: 'Confirmed',
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Refunded'],
    default: 'Pending',
  },
  paymentMethod: {
    type: String,
    enum: ['Razorpay Card', 'UPI', 'NetBanking', 'Pay at Hotel'],
    default: 'Razorpay Card',
  },
  paymentId: { type: String, default: '' },
  cancellationReason: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
