const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { protect, adminOnly } = require('../middleware/auth');
const { parseDateOnly, getOverlappingBookedRooms } = require('../utils/pricing');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    cb(null, safeName);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/rooms - List rooms with filters & date availability
router.get('/', async (req, res) => {
  try {
    const { category, minPrice, maxPrice, guests, availableOnly, checkIn, checkOut, roomsNeeded = 1, search } = req.query;
    const filter = {};

    if (category && category !== 'All') filter.category = category;
    if (minPrice || maxPrice) {
      filter.pricePerNight = {};
      if (minPrice) filter.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) filter.pricePerNight.$lte = Number(maxPrice);
    }
    if (guests) filter.maxOccupancy = { $gte: Number(guests) };
    if (availableOnly === 'true') filter.status = 'Available';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const rooms = await Room.find(filter).sort({ pricePerNight: 1 });

    let checkInDate = null;
    let checkOutDate = null;
    if (checkIn && checkOut) {
      checkInDate = parseDateOnly(checkIn);
      checkOutDate = parseDateOnly(checkOut);
    }

    const enriched = await Promise.all(
      rooms.map(async (room) => {
        const obj = room.toObject();
        if (checkInDate && checkOutDate && checkOutDate > checkInDate) {
          const bookedCount = await getOverlappingBookedRooms(room._id, checkInDate, checkOutDate);
          const remaining = Math.max(0, room.totalRooms - bookedCount);
          obj.availableCount = room.status === 'Available' ? remaining : 0;
          obj.isAvailableForDates = room.status === 'Available' && remaining >= Number(roomsNeeded);
        } else {
          obj.availableCount = room.status === 'Available' ? room.totalRooms : 0;
          obj.isAvailableForDates = room.status === 'Available';
        }
        return obj;
      })
    );

    const result = availableOnly === 'true' && checkInDate && checkOutDate
      ? enriched.filter((r) => r.isAvailableForDates)
      : enriched;

    res.json({ rooms: result });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load rooms.', error: err.message });
  }
});

// GET /api/rooms/:id - Single room + booked date ranges for calendar
router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found.' });

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const activeBookings = await Booking.find({
      roomId: room._id,
      status: { $in: ['Pending', 'Confirmed', 'Checked-In'] },
      checkOut: { $gte: today },
    }).select('checkIn checkOut roomsBooked');

    res.json({
      room,
      bookedRanges: activeBookings.map((b) => ({
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        roomsBooked: b.roomsBooked,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load room details.', error: err.message });
  }
});

// POST /api/rooms/upload - Admin upload room image
router.post('/upload', protect, adminOnly, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image file provided.' });
  res.status(201).json({ imageUrl: `/uploads/${req.file.filename}` });
});

// POST /api/rooms - Admin create room
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const data = req.body;
    const slug = (data.slug || data.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now().toString().slice(-4);

    const room = await Room.create({
      ...data,
      slug,
      amenities: Array.isArray(data.amenities)
        ? data.amenities
        : String(data.amenities || '').split(',').map((s) => s.trim()).filter(Boolean),
      images: Array.isArray(data.images) && data.images.length
        ? data.images
        : ['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80'],
    });
    res.status(201).json({ room, message: 'Room created successfully.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to create room.', error: err.message });
  }
});

// PUT /api/rooms/:id - Admin update room
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const data = { ...req.body };
    if (typeof data.amenities === 'string') {
      data.amenities = data.amenities.split(',').map((s) => s.trim()).filter(Boolean);
    }
    const room = await Room.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    res.json({ room, message: 'Room updated successfully.' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update room.', error: err.message });
  }
});

// DELETE /api/rooms/:id - Admin delete room
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    res.json({ message: 'Room deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete room.', error: err.message });
  }
});

module.exports = router;
