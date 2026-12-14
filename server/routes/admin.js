const express = require('express');
const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const HotelConfig = require('../models/HotelConfig');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Public GET /api/admin/config (public hotel info for footer/contact/policies)
router.get('/config', async (req, res) => {
  try {
    let config = await HotelConfig.findOne();
    if (!config) config = await HotelConfig.create({});
    res.json({ config });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load hotel configuration.', error: err.message });
  }
});

// Admin PUT /api/admin/config
router.put('/config', protect, adminOnly, async (req, res) => {
  try {
    let config = await HotelConfig.findOne();
    if (!config) {
      config = await HotelConfig.create(req.body);
    } else {
      Object.assign(config, req.body);
      await config.save();
    }
    res.json({ config, message: 'Hotel settings updated successfully.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update hotel settings.', error: err.message });
  }
});

// Admin GET /api/admin/dashboard
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const [totalBookings, totalCustomers, rooms, bookings, payments] = await Promise.all([
      Booking.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Room.find(),
      Booking.find().sort({ createdAt: -1 }),
      Payment.find(),
    ]);

    const totalRoomInventory = rooms.reduce((sum, r) => sum + (r.totalRooms || 1), 0);
    const activeCheckedInOrConfirmed = bookings.filter((b) =>
      ['Confirmed', 'Checked-In'].includes(b.status)
    );
    const occupiedRooms = Math.min(
      totalRoomInventory,
      activeCheckedInOrConfirmed.reduce((sum, b) => sum + (b.roomsBooked || 1), 0)
    );
    const availableRooms = Math.max(0, totalRoomInventory - occupiedRooms);

    const paidPayments = payments.filter((p) => p.status === 'Paid');
    const totalRevenue = paidPayments.reduce((sum, p) => sum + p.amount, 0);
    const pendingRevenue = payments
      .filter((p) => p.status === 'Pending')
      .reduce((sum, p) => sum + p.amount, 0);

    // Revenue by room category for chart
    const categoryRevenueMap = {};
    bookings
      .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
      .forEach((b) => {
        const cat = b.roomCategory || 'Other';
        categoryRevenueMap[cat] = (categoryRevenueMap[cat] || 0) + (b.pricing?.totalAmount || 0);
      });

    const categoryRevenue = Object.entries(categoryRevenueMap).map(([category, revenue]) => ({
      category,
      revenue,
    }));

    // Booking status distribution
    const statusMap = {};
    bookings.forEach((b) => {
      statusMap[b.status] = (statusMap[b.status] || 0) + 1;
    });

    res.json({
      stats: {
        totalBookings,
        totalCustomers,
        totalRoomInventory,
        occupiedRooms,
        availableRooms,
        occupancyRate: totalRoomInventory > 0 ? Math.round((occupiedRooms / totalRoomInventory) * 100) : 0,
        totalRevenue,
        pendingRevenue,
      },
      categoryRevenue,
      statusBreakdown: statusMap,
      recentBookings: bookings.slice(0, 8),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load dashboard overview.', error: err.message });
  }
});

// Admin GET /api/admin/customers
router.get('/customers', protect, adminOnly, async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
    const bookings = await Booking.find().sort({ createdAt: -1 });

    const enriched = customers.map((c) => {
      const custBookings = bookings.filter((b) => b.userId.toString() === c._id.toString());
      const totalSpent = custBookings
        .filter((b) => b.paymentStatus === 'Paid')
        .reduce((sum, b) => sum + (b.pricing?.totalAmount || 0), 0);

      return {
        ...c.toObject(),
        bookingCount: custBookings.length,
        totalSpent,
        bookings: custBookings,
      };
    });

    res.json({ customers: enriched });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load customers.', error: err.message });
  }
});

// Admin PUT /api/admin/customers/:id
router.put('/customers/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, phone, address, city, loyaltyTier } = req.body;
    const customer = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, address, city, loyaltyTier },
      { new: true }
    ).select('-password');
    if (!customer) return res.status(404).json({ message: 'Customer not found.' });
    res.json({ customer, message: 'Customer updated.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update customer.', error: err.message });
  }
});

module.exports = router;
