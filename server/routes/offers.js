const express = require('express');
const Offer = require('../models/Offer');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { active: true, validUntil: { $gte: new Date() } };
    const offers = await Offer.find(filter).sort({ discountPercent: -1 });
    res.json({ offers });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load offers.', error: err.message });
  }
});

router.post('/validate', async (req, res) => {
  try {
    const { code, nights = 1 } = req.body;
    if (!code) return res.status(400).json({ message: 'Enter a promo code.' });
    const offer = await Offer.findOne({
      code: code.trim().toUpperCase(),
      active: true,
      validUntil: { $gte: new Date() },
    });
    if (!offer) return res.status(404).json({ message: 'Invalid or expired promo code.' });
    if (nights < offer.minNights) {
      return res.status(400).json({ message: `Code ${offer.code} requires at least ${offer.minNights} nights.` });
    }
    res.json({ offer, message: `${offer.code} applied (${offer.discountPercent}% off)!` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to validate promo code.', error: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const offer = await Offer.create(req.body);
    res.status(201).json({ offer, message: 'Offer created.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to create offer.', error: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ offer, message: 'Offer updated.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update offer.', error: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Offer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Offer deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete offer.', error: err.message });
  }
});

module.exports = router;
