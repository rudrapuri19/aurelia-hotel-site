const Booking = require('../models/Booking');
const Offer = require('../models/Offer');
const HotelConfig = require('../models/HotelConfig');

function parseDateOnly(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function calculateNights(checkInDate, checkOutDate) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((checkOutDate.getTime() - checkInDate.getTime()) / msPerDay);
}

async function getOverlappingBookedRooms(roomId, checkInDate, checkOutDate) {
  const overlapping = await Booking.find({
    roomId,
    status: { $in: ['Pending', 'Confirmed', 'Checked-In'] },
    checkIn: { $lt: checkOutDate },
    checkOut: { $gt: checkInDate },
  });
  return overlapping.reduce((sum, b) => sum + (b.roomsBooked || 1), 0);
}

async function calculateBookingPricing({ room, nights, roomsBooked, addOns = [], couponCode = '' }) {
  const config = await HotelConfig.findOne();
  const serviceChargePercent = config ? config.serviceChargePercent : 5;

  const roomRate = room.pricePerNight;
  const roomCharges = roomRate * nights * roomsBooked;

  // Indian GST slab: 12% for tariff <= 7500, 18% for > 7500
  const gstRate = roomRate <= 7500 ? 0.12 : 0.18;
  const taxes = Math.round(roomCharges * gstRate);
  const serviceCharge = Math.round(roomCharges * (serviceChargePercent / 100));

  const addOnsTotal = Array.isArray(addOns)
    ? addOns.reduce((sum, a) => sum + (Number(a.price) || 0), 0)
    : 0;

  let discount = 0;
  let appliedCoupon = '';

  if (couponCode && couponCode.trim()) {
    const offer = await Offer.findOne({
      code: couponCode.trim().toUpperCase(),
      active: true,
      validUntil: { $gte: new Date() },
    });
    if (offer && nights >= (offer.minNights || 1)) {
      const rawDiscount = Math.round((roomCharges * offer.discountPercent) / 100);
      discount = Math.min(rawDiscount, offer.maxDiscount || rawDiscount);
      appliedCoupon = offer.code;
    }
  }

  const totalAmount = Math.max(0, roomCharges + taxes + serviceCharge + addOnsTotal - discount);

  return {
    roomRate,
    roomCharges,
    gstRatePercent: Math.round(gstRate * 100),
    taxes,
    serviceCharge,
    addOnsTotal,
    discount,
    couponCode: appliedCoupon,
    totalAmount,
  };
}

module.exports = {
  parseDateOnly,
  calculateNights,
  getOverlappingBookedRooms,
  calculateBookingPricing,
};
