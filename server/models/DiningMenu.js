const mongoose = require('mongoose');

const diningMenuSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Beverages', 'Desserts'],
  },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  isVeg: { type: Boolean, default: true },
  isChefSpecial: { type: Boolean, default: false },
  image: { type: String, required: true },
  available: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('DiningMenu', diningMenuSchema);
