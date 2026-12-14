const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  bookingRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  bookingId: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  method: { type: String, default: 'Razorpay Card' },
  mode: { type: String, enum: ['sandbox', 'live'], default: 'sandbox' },
  razorpayOrderId: { type: String, required: true },
  razorpayPaymentId: { type: String, default: '' },
  invoiceNumber: { type: String, required: true, unique: true },
  status: { type: String, enum: ['Pending', 'Paid', 'Refunded', 'Failed'], default: 'Pending' },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
