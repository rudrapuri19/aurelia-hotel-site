const mongoose = require('mongoose');

const galleryItemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['Exterior', 'Lobby', 'Rooms', 'Dining', 'Pool', 'Events', 'Facilities'],
  },
  imageUrl: { type: String, required: true },
  caption: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('GalleryItem', galleryItemSchema);
