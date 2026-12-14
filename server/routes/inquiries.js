const express = require('express');
const Inquiry = require('../models/Inquiry');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Name, email, subject, and message are required.' });
    }
    const inquiry = await Inquiry.create({ name, email, phone, subject, message });
    res.status(201).json({ inquiry, message: 'Your inquiry has been received. Our concierge will respond shortly.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to submit inquiry.', error: err.message });
  }
});

router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    res.json({ inquiries });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load inquiries.', error: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ inquiry });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update inquiry.', error: err.message });
  }
});

module.exports = router;
