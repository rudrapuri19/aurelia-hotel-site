const express = require('express');
const DiningMenu = require('../models/DiningMenu');
const TableReservation = require('../models/TableReservation');
const { protect, optionalAuth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/menu', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category && category !== 'All' ? { category } : {};
    const items = await DiningMenu.find(filter).sort({ category: 1, name: 1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load menu.', error: err.message });
  }
});

router.post('/menu', protect, adminOnly, async (req, res) => {
  try {
    const item = await DiningMenu.create(req.body);
    res.status(201).json({ item, message: 'Menu item added.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add menu item.', error: err.message });
  }
});

router.post('/reservations', optionalAuth, async (req, res) => {
  try {
    const { guestName, email, phone, date, timeSlot, guests, diningArea, specialRequests } = req.body;
    if (!guestName || !email || !phone || !date || !timeSlot || !guests) {
      return res.status(400).json({ message: 'Please fill in all required table reservation fields.' });
    }
    const reservationId = `TBL-${Math.floor(1000 + Math.random() * 9000)}`;
    const reservation = await TableReservation.create({
      reservationId,
      userId: req.user ? req.user._id : null,
      guestName,
      email,
      phone,
      date,
      timeSlot,
      guests: Number(guests),
      diningArea: diningArea || 'Saffron & Stone Main Hall',
      specialRequests: specialRequests || '',
    });
    res.status(201).json({ reservation, message: `Table reserved (${reservationId}).` });
  } catch (err) {
    res.status(400).json({ message: 'Failed to reserve table.', error: err.message });
  }
});

router.get('/reservations', protect, adminOnly, async (req, res) => {
  try {
    const reservations = await TableReservation.find().sort({ createdAt: -1 });
    res.json({ reservations });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load table reservations.', error: err.message });
  }
});

module.exports = router;
