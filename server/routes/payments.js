const express = require('express');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

function isLiveRazorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

// POST /api/payments/create-order
router.post('/create-order', protect, async (req, res) => {
  try {
    const { bookingId, method = 'Razorpay Card' } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    const amountInPaise = Math.round(booking.pricing.totalAmount * 100);
    const invoiceNumber = `INV-AUR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}${Date.now().toString().slice(-3)}`;

    if (isLiveRazorpayConfigured()) {
      const Razorpay = require('razorpay');
      const instance = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const order = await instance.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: booking.bookingId,
      });

      const payment = await Payment.create({
        bookingRef: booking._id,
        bookingId: booking.bookingId,
        userId: req.user._id,
        customerName: booking.guestInfo.name,
        customerEmail: booking.guestInfo.email,
        amount: booking.pricing.totalAmount,
        method,
        mode: 'live',
        razorpayOrderId: order.id,
        invoiceNumber,
        status: 'Pending',
      });

      return res.json({
        mode: 'live',
        keyId: process.env.RAZORPAY_KEY_ID,
        order,
        paymentRecordId: payment._id,
      });
    }

    // Clearly labelled Sandbox Test Mode when Razorpay API credentials are not configured
    const sandboxOrderId = `order_sandbox_${Date.now()}`;
    const payment = await Payment.create({
      bookingRef: booking._id,
      bookingId: booking.bookingId,
      userId: req.user._id,
      customerName: booking.guestInfo.name,
      customerEmail: booking.guestInfo.email,
      amount: booking.pricing.totalAmount,
      method,
      mode: 'sandbox',
      razorpayOrderId: sandboxOrderId,
      invoiceNumber,
      status: method === 'Pay at Hotel' ? 'Pending' : 'Pending',
    });

    res.json({
      mode: 'sandbox',
      notice: 'Sandbox Test Mode: No real money is charged.',
      order: {
        id: sandboxOrderId,
        amount: amountInPaise,
        currency: 'INR',
        receipt: booking.bookingId,
      },
      paymentRecordId: payment._id,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to initiate payment order.', error: err.message });
  }
});

// POST /api/payments/verify
router.post('/verify', protect, async (req, res) => {
  try {
    const {
      paymentRecordId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      method = 'Razorpay Card',
    } = req.body;

    const payment = await Payment.findById(paymentRecordId);
    if (!payment) return res.status(404).json({ message: 'Payment record not found.' });

    if (payment.mode === 'live' && isLiveRazorpayConfigured()) {
      const expected = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expected !== razorpay_signature) {
        payment.status = 'Failed';
        await payment.save();
        return res.status(400).json({ message: 'Payment signature verification failed.' });
      }
    }

    const finalPaymentId = razorpay_payment_id || `pay_sandbox_${Date.now()}`;
    const isPayAtHotel = method === 'Pay at Hotel';

    payment.method = method;
    payment.razorpayPaymentId = isPayAtHotel ? 'PAY_AT_HOTEL' : finalPaymentId;
    payment.status = isPayAtHotel ? 'Pending' : 'Paid';
    await payment.save();

    const booking = await Booking.findById(payment.bookingRef);
    if (booking) {
      booking.paymentMethod = method;
      booking.paymentId = payment.razorpayPaymentId;
      booking.paymentStatus = isPayAtHotel ? 'Pending' : 'Paid';
      await booking.save();
    }

    res.json({
      verified: true,
      mode: payment.mode,
      payment,
      booking,
      message: isPayAtHotel
        ? 'Reservation confirmed with Pay at Hotel option.'
        : 'Sandbox payment verified and invoice generated.',
    });
  } catch (err) {
    res.status(500).json({ message: 'Payment verification failed.', error: err.message });
  }
});

// GET /api/payments - Admin list all payment records
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });
    res.json({ payments });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load payments.', error: err.message });
  }
});

// PUT /api/payments/:id/mark-paid - Admin mark pending Pay-at-Hotel as Paid
router.put('/:id/mark-paid', protect, adminOnly, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found.' });
    payment.status = 'Paid';
    await payment.save();
    await Booking.findByIdAndUpdate(payment.bookingRef, { paymentStatus: 'Paid' });
    res.json({ payment, message: 'Payment marked as Paid.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update payment.', error: err.message });
  }
});

module.exports = router;
