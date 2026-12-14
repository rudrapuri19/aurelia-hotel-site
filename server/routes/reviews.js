const express = require('express');
const Review = require('../models/Review');
const { protect, optionalAuth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { approved: true };
    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load reviews.', error: err.message });
  }
});

router.post('/', optionalAuth, async (req, res) => {
  try {
    const { guestName, guestLocation, roomCategory, rating, title, comment } = req.body;
    if (!guestName || !rating || !comment) {
      return res.status(400).json({ message: 'Name, rating, and review comment are required.' });
    }
    const review = await Review.create({
      userId: req.user ? req.user._id : null,
      guestName,
      guestLocation: guestLocation || 'India',
      roomCategory: roomCategory || 'Deluxe Room',
      rating: Number(rating),
      title: title || 'Guest Experience',
      comment,
      approved: true,
    });
    res.status(201).json({ review, message: 'Thank you for your review!' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to submit review.', error: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: 'Review removed.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove review.', error: err.message });
  }
});

module.exports = router;
