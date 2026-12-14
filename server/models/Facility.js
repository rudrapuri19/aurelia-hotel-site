const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  hours: { type: String, required: true },
  location: { type: String, default: 'Main Resort Wing' },
  image: { type: String, required: true },
  highlights: [{ type: String }],
  featured: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Facility', facilitySchema);
