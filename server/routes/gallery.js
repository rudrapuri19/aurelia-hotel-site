const express = require('express');
const GalleryItem = require('../models/GalleryItem');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category && category !== 'All' ? { category } : {};
    const items = await GalleryItem.find(filter).sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load gallery.', error: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const item = await GalleryItem.create(req.body);
    res.status(201).json({ item, message: 'Gallery image added.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add gallery image.', error: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await GalleryItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Gallery image deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete gallery image.', error: err.message });
  }
});

module.exports = router;
