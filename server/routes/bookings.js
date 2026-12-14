const express = require('express');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const HotelConfig = require('../models/HotelConfig');
const { protect, adminOnly } = require('../middleware/auth');
const {
  parseDateOnly,
  calculateNights,
  getOverlappingBookedRooms,
  calculateBookingPricing,
} = require('../utils/pricing');
const { sendBookingConfirmationEmail } = require('../utils/email');

const router = express.Router();

// POST /api/bookings/quote - Calculate pricing & verify availability
router.post('/quote', async (req, res) => {
  try {
    const { roomId, checkIn, checkOut, roomsBooked = 1, addOns = [], couponCode = '' } = req.body;
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Selected room not found.' });

    const checkInDate = parseDateOnly(checkIn);
    const checkOutDate = parseDateOnly(checkOut);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (!checkInDate || !checkOutDate) {
      return res.status(400).json({ message: 'Please provide valid check-in and check-out dates.' });
    }
    if (checkInDate < today) {
      return res.status(400).json({ message: 'Check-in date cannot be in the past.' });
    }
    if (checkOutDate <= checkInDate) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date.' });
    }

    const nights = calculateNights(checkInDate, checkOutDate);
    const bookedCount = await getOverlappingBookedRooms(room._id, checkInDate, checkOutDate);
    const remaining = room.status === 'Available' ? Math.max(0, room.totalRooms - bookedCount) : 0;

    if (remaining < Number(roomsBooked)) {
      return res.status(409).json({
        message: `Only ${remaining} room(s) available for the selected dates.`,
        availableRooms: remaining,
      });
    }

    const pricing = await calculateBookingPricing({
      room,
      nights,
      roomsBooked: Number(roomsBooked),
      addOns,
      couponCode,
    });

    res.json({
      available: true,
      availableRooms: remaining,
      nights,
      pricing,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to calculate quote.', error: err.message });
  }
});

// POST /api/bookings - Create reservation
router.post('/', protect, async (req, res) => {
  try {
    const {
      roomId,
      checkIn,
      checkOut,
      guests,
      roomsBooked = 1,
      guestInfo,
      addOns = [],
      couponCode = '',
      paymentMethod = 'Razorpay Card',
    } = req.body;

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    if (room.status !== 'Available') {
      return res.status(400).json({ message: 'This room category is currently unavailable for booking.' });
    }

    const checkInDate = parseDateOnly(checkIn);
    const checkOutDate = parseDateOnly(checkOut);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (!checkInDate || !checkOutDate || checkInDate < today || checkOutDate <= checkInDate) {
      return res.status(400).json({ message: 'Invalid check-in or check-out dates.' });
    }
    if (!guestInfo || !guestInfo.name || !guestInfo.email || !guestInfo.phone) {
      return res.status(400).json({ message: 'Guest name, email, and phone are required.' });
    }

    const maxGuestsAllowed = room.maxOccupancy * Number(roomsBooked);
    if (Number(guests) > maxGuestsAllowed) {
      return res.status(400).json({
        message: `Selected room(s) accommodate up to ${maxGuestsAllowed} guests. Please add another room or choose a larger suite.`,
      });
    }

    const bookedCount = await getOverlappingBookedRooms(room._id, checkInDate, checkOutDate);
    const remaining = Math.max(0, room.totalRooms - bookedCount);
    if (remaining < Number(roomsBooked)) {
      return res.status(409).json({
        message: `Insufficient availability for these dates. Only ${remaining} room(s) left.`,
      });
    }

    const nights = calculateNights(checkInDate, checkOutDate);
    const pricing = await calculateBookingPricing({
      room,
      nights,
      roomsBooked: Number(roomsBooked),
      addOns,
      couponCode,
    });

    const config = await HotelConfig.findOne();
    const initialStatus = config && config.manualApprovalRequired ? 'Pending' : 'Confirmed';

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const bookingId = `AUR-${new Date().getFullYear()}-${randomDigits}`;

    const booking = await Booking.create({
      bookingId,
      userId: req.user._id,
      roomId: room._id,
      roomName: room.name,
      roomCategory: room.category,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      nights,
      guests: Number(guests),
      roomsBooked: Number(roomsBooked),
      guestInfo,
      addOns,
      pricing,
      status: initialStatus,
      paymentStatus: 'Pending',
      paymentMethod,
    });

    await sendBookingConfirmationEmail({ to: guestInfo.email, booking });

    res.status(201).json({
      booking,
      message: `Reservation ${booking.bookingId} created successfully.`,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create reservation.', error: err.message });
  }
});

// GET /api/bookings/my - Logged-in customer's bookings
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('roomId', 'name category images pricePerNight bedType sizeSqFt')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load bookings.', error: err.message });
  }
});

// PUT /api/bookings/:id/cancel - Customer cancels eligible booking
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this booking.' });
    }
    if (['Checked-In', 'Checked-Out', 'Cancelled', 'Rejected'].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot cancel a booking with status "${booking.status}".` });
    }

    booking.status = 'Cancelled';
    booking.cancellationReason = req.body.reason || 'Cancelled by guest';
    if (booking.paymentStatus === 'Paid') {
      booking.paymentStatus = 'Refunded';
    }
    await booking.save();

    res.json({ booking, message: 'Booking cancelled successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel booking.', error: err.message });
  }
});

// GET /api/bookings - Admin list all bookings with search/filter
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { search, status } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (search) {
      filter.$or = [
        { bookingId: { $regex: search, $options: 'i' } },
        { 'guestInfo.name': { $regex: search, $options: 'i' } },
        { 'guestInfo.email': { $regex: search, $options: 'i' } },
        { roomName: { $regex: search, $options: 'i' } },
      ];
    }
    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bookings.', error: err.message });
  }
});

// PUT /api/bookings/:id/status - Admin update booking status (Approve/Reject/Check-In/Check-Out/Cancel)
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled', 'Rejected'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status.' });
    }
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    booking.status = status;
    if (['Cancelled', 'Rejected'].includes(status) && booking.paymentStatus === 'Paid') {
      booking.paymentStatus = 'Refunded';
    }
    await booking.save();
    res.json({ booking, message: `Booking updated to ${status}.` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update booking status.', error: err.message });
  }
});

module.exports = router;
