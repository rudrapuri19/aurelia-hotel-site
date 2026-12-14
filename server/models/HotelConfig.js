const mongoose = require('mongoose');

const hotelConfigSchema = new mongoose.Schema({
  hotelName: { type: String, default: 'The Aurelia Grandeur' },
  tagline: { type: String, default: 'Timeless Heritage. Contemporary Luxury.' },
  address: { type: String, default: 'Plot 14, Sabarmati Heritage Boulevard, Gandhinagar - Ahmedabad Highway, Gujarat 382010, India' },
  phone: { type: String, default: '+91 79 2324 8800' },
  conciergePhone: { type: String, default: '+91 79 2324 8899' },
  email: { type: String, default: 'reservations@aureliagrandeur.com' },
  checkInTime: { type: String, default: '2:00 PM' },
  checkOutTime: { type: String, default: '11:00 AM' },
  serviceChargePercent: { type: Number, default: 5 },
  manualApprovalRequired: { type: Boolean, default: false },
  cancellationPolicy: {
    type: String,
    default: 'Free cancellation up to 48 hours prior to check-in. Cancellations within 48 hours incur a 1-night room charge.',
  },
  aboutSummary: {
    type: String,
    default: 'Set along the serene banks of the Sabarmati corridor between Ahmedabad and Gandhinagar, The Aurelia Grandeur blends royal Gujarati courtyard architecture with contemporary five-star hospitality.',
  },
  socialLinks: {
    instagram: { type: String, default: 'https://instagram.com' },
    facebook: { type: String, default: 'https://facebook.com' },
    twitter: { type: String, default: 'https://x.com' },
    linkedin: { type: String, default: 'https://linkedin.com' },
  },
}, { timestamps: true });

module.exports = mongoose.model('HotelConfig', hotelConfigSchema);
