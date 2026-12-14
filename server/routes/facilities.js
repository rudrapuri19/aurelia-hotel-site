const express = require('express');
const Facility = require('../models/Facility');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const facilities = await Facility.find().sort({ createdAt: 1 });
    res.json({ facilities });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load facilities.', error: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const data = req.body;
    const slug = (data.slug || data.name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const facility = await Facility.create({ ...data, slug });
    res.status(201).json({ facility, message: 'Facility added.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add facility.', error: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const facility = await Facility.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!facility) return res.status(404).json({ message: 'Facility not found.' });
    res.json({ facility, message: 'Facility updated.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update facility.', error: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Facility.findByIdAndDelete(req.params.id);
    res.json({ message: 'Facility deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete facility.', error: err.message });
  }
});

module.exports = router;
