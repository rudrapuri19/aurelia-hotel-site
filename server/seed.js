const User = require('./models/User');
const Room = require('./models/Room');
const Facility = require('./models/Facility');
const DiningMenu = require('./models/DiningMenu');
const Offer = require('./models/Offer');
const Review = require('./models/Review');
const GalleryItem = require('./models/GalleryItem');
const HotelConfig = require('./models/HotelConfig');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');

async function seedDatabase() {
  const roomCount = await Room.countDocuments();
  if (roomCount > 0) {
    return;
  }

  console.log('Seeding The Aurelia Grandeur database with initial luxury hotel data...');

  await HotelConfig.create({
    hotelName: 'The Aurelia Grandeur',
    tagline: 'Timeless Heritage. Contemporary Luxury.',
    address: 'Plot 14, Sabarmati Heritage Boulevard, Gandhinagar - Ahmedabad Highway, Gujarat 382010, India',
    phone: '+91 79 2324 8800',
    conciergePhone: '+91 79 2324 8899',
    email: 'reservations@aureliagrandeur.com',
    checkInTime: '2:00 PM',
    checkOutTime: '11:00 AM',
    serviceChargePercent: 5,
    manualApprovalRequired: false,
  });

  const adminUser = await User.create({
    name: 'Vikramaditya Patel',
    email: 'admin@aureliagrandeur.com',
    password: 'Admin@123',
    phone: '+91 98250 11223',
    address: 'Executive Wing, The Aurelia Grandeur, Gandhinagar',
    city: 'Gandhinagar',
    role: 'admin',
    loyaltyTier: 'Platinum',
  });

  const guestUser = await User.create({
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    password: 'Guest@123',
    phone: '+91 98980 44556',
    address: '18CG Road, Navrangpura',
    city: 'Ahmedabad',
    role: 'customer',
    loyaltyTier: 'Gold',
  });

  const guestUser2 = await User.create({
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    password: 'Guest@123',
    phone: '+91 98201 77889',
    address: '42 Marine Drive',
    city: 'Mumbai',
    role: 'customer',
    loyaltyTier: 'Classic',
  });

  const rooms = await Room.insertMany([
    {
      name: 'Aurelia Courtyard Standard',
      slug: 'aurelia-courtyard-standard',
      category: 'Standard Room',
      shortDescription: 'Refined comfort overlooking manicured sandstone courtyards.',
      description: 'Thoughtfully appointed with handcrafted teak furnishings, Belgian cotton linens, a marble rain shower, and floor-to-ceiling windows opening onto our tranquil inner gardens. Ideal for solo travellers and short business stays.',
      pricePerNight: 5800,
      maxOccupancy: 2,
      bedType: 'Queen Bed',
      sizeSqFt: 340,
      viewType: 'Courtyard Garden View',
      amenities: ['High-Speed Wi-Fi', '43" Smart TV', 'Rain Shower', 'Tea & Coffee Maker', 'In-Room Safe', 'Work Desk', '24/7 Room Service'],
      images: [
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      ],
      totalRooms: 8,
      status: 'Available',
      featured: false,
      rating: 4.7,
      reviewCount: 34,
    },
    {
      name: 'Sabarmati Deluxe Sanctuary',
      slug: 'sabarmati-deluxe-sanctuary',
      category: 'Deluxe Room',
      shortDescription: 'Warm neutral tones, private Juliet balcony, and plush king bedding.',
      description: 'An expansive retreat styled in warm sandstone and brushed brass accents. Features a private Juliet balcony, ergonomic lounge seating, artisanal bath amenities, and seamless smart-room lighting controls.',
      pricePerNight: 7400,
      maxOccupancy: 3,
      bedType: 'King Bed',
      sizeSqFt: 430,
      viewType: 'Pool & Palm Terrace View',
      amenities: ['Private Balcony', 'High-Speed Wi-Fi', '50" 4K TV', 'Mini Bar', 'Bathtub & Rain Shower', 'Espresso Machine', 'Pillow Menu'],
      images: [
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      ],
      totalRooms: 6,
      status: 'Available',
      featured: true,
      rating: 4.8,
      reviewCount: 48,
    },
    {
      name: 'Grand Executive Corner Room',
      slug: 'grand-executive-corner',
      category: 'Executive Room',
      shortDescription: 'Dual-aspect skyline views with Executive Lounge privileges.',
      description: 'Designed for discerning business and leisure guests, offering panoramic dual-aspect windows, an executive workstation, complimentary evening cocktails at the Aurelia Club Lounge, and express garment pressing.',
      pricePerNight: 9800,
      maxOccupancy: 3,
      bedType: 'King Bed',
      sizeSqFt: 520,
      viewType: 'Panoramic Skyline View',
      amenities: ['Club Lounge Access', 'Complimentary Breakfast', 'Express Pressing', '55" Smart TV', 'Nespresso Bar', 'Soaking Tub', 'Airport Drop-off'],
      images: [
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
      ],
      totalRooms: 5,
      status: 'Available',
      featured: true,
      rating: 4.9,
      reviewCount: 29,
    },
    {
      name: 'Heritage Premium Pavilion',
      slug: 'heritage-premium-pavilion',
      category: 'Premium Room',
      shortDescription: 'Hand-carved jali screens, private sit-out deck, and bespoke butler service.',
      description: 'Inspired by Gujarat’s stepwell geometry, the Heritage Premium Pavilion pairs artisanal stone craftsmanship with modern indulgence—featuring a furnished terrace, deep freestanding tub, and dedicated evening turndown service.',
      pricePerNight: 12500,
      maxOccupancy: 3,
      bedType: 'Super King Bed',
      sizeSqFt: 620,
      viewType: 'Riverfront & Lotus Pond View',
      amenities: ['Private Terrace', 'Butler Service', 'Freestanding Tub', 'Bang & Olufsen Audio', 'Club Lounge Access', 'Breakfast Included', 'Evening Canapés'],
      images: [
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      ],
      totalRooms: 4,
      status: 'Available',
      featured: false,
      rating: 4.9,
      reviewCount: 22,
    },
    {
      name: 'Royal Courtyard Family Suite',
      slug: 'royal-courtyard-family-suite',
      category: 'Family Suite',
      shortDescription: 'Two-zone suite with separate living parlor and twin-plus-king comfort.',
      description: 'Spaciously proportioned for families traveling together. Includes a master king bedroom, an interconnecting kids’ lounge with convertible twin daybeds, dining alcove for four, and complimentary kids’ club access.',
      pricePerNight: 16500,
      maxOccupancy: 5,
      bedType: '1 King Bed + 2 Twin Beds',
      sizeSqFt: 880,
      viewType: 'Resort Pool & Garden View',
      amenities: ['2 Bathrooms', 'Separate Living Room', 'Dining Table for 4', 'Kids Welcome Kit', '2 Smart TVs', 'Breakfast Included', 'Board Games & Books'],
      images: [
        'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      ],
      totalRooms: 3,
      status: 'Available',
      featured: true,
      rating: 4.8,
      reviewCount: 19,
    },
    {
      name: 'The Aurelia Presidential Luxury Suite',
      slug: 'aurelia-presidential-luxury-suite',
      category: 'Luxury Suite',
      shortDescription: 'Flagship penthouse suite with private plunge terrace and 24-hour butler.',
      description: 'Our crown jewel spanning the top floor. Features an expansive private terrace, marble foyer, formal dining salon for six, walk-in dressing gallery, spa bathroom with hydro-jet tub, and complimentary chauffeur-driven airport transfers.',
      pricePerNight: 26500,
      maxOccupancy: 4,
      bedType: 'Signature Emperor King',
      sizeSqFt: 1450,
      viewType: '360° Riverfront & City Skyline',
      amenities: ['Private Plunge Terrace', '24h Dedicated Butler', 'Chauffeur Airport Transfer', 'Private Dining Salon', 'Jacuzzi & Steam', 'Sommelier Wine Bar', 'All Meals Breakfast & High Tea'],
      images: [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      ],
      totalRooms: 2,
      status: 'Available',
      featured: true,
      rating: 5.0,
      reviewCount: 15,
    },
  ]);

  await Facility.insertMany([
    {
      name: 'Infinity Temperature-Controlled Pool',
      slug: 'swimming-pool',
      category: 'Recreation',
      description: 'Unwind at our 35-meter marble-lined infinity pool framed by date palms, shaded cabanas, and poolside refreshment service.',
      hours: '6:00 AM – 10:00 PM',
      location: 'Lower Courtyard Deck',
      image: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80',
      highlights: ['Heated in winter months', 'Dedicated kids splash zone', 'Poolside cabanas & towel service'],
    },
    {
      name: 'Saffron & Stone Fine Dining',
      slug: 'restaurant-and-dining',
      category: 'Culinary',
      description: 'Our flagship all-day and evening culinary destination celebrating royal Gujarati thalis, North Indian tandoor classics, and modern European plates.',
      hours: '7:00 AM – 11:30 PM',
      location: 'Lobby Promenade Level',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
      highlights: ['Live open-hearth kitchen', 'Private Chef’s Table', 'Curated mocktail & wine cellar'],
    },
    {
      name: 'Prana Ayurveda & Luxury Spa',
      slug: 'spa-and-wellness',
      category: 'Wellness',
      description: 'Six serene treatment suites offering traditional Abhyanga therapies, aromatic hot-stone rituals, hydrotherapy, and couples’ wellness journeys.',
      hours: '9:00 AM – 9:00 PM',
      location: 'East Tranquility Pavilion',
      image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
      highlights: ['Certified Ayurvedic therapists', 'Steam, sauna & vitality pool', 'Organic botanical oils'],
    },
    {
      name: 'Aurelia Athletic Studio & Gym',
      slug: 'gym-and-fitness-center',
      category: 'Fitness',
      description: 'Equipped with next-generation Technogym cardio consoles, Olympic free weights, reformer Pilates zone, and personal trainers on request.',
      hours: 'Open 24 Hours',
      location: 'Mezzanine Wellness Wing',
      image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80',
      highlights: ['24/7 keycard access', 'Sunrise yoga terrace', 'Chilled towels & electrolyte bar'],
    },
    {
      name: 'The Darbar Grand Ballroom & Conferences',
      slug: 'conference-and-banquet-halls',
      category: 'Events',
      description: 'Pillar-less 8,500 sq. ft. ballroom and four executive boardrooms outfitted with 4K LED walls, Dolby acoustics, and bespoke wedding & gala catering.',
      hours: 'By Reservation (7:00 AM – 12:00 AM)',
      location: 'Convention Wing',
      image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
      highlights: ['Up to 600 theatre-style guests', 'Dedicated event concierge', 'Pre-function lawn terrace'],
    },
    {
      name: 'Enterprise-Grade High-Speed Wi-Fi',
      slug: 'free-wifi',
      category: 'Connectivity',
      description: 'Complimentary symmetric fiber Wi-Fi across every suite, garden cabana, restaurant, and conference hall with seamless multi-device roaming.',
      hours: '24/7 Uninterrupted',
      location: 'Property-Wide',
      image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
      highlights: ['Up to 500 Mbps dedicated', 'Private VLAN for conferences', 'Zero-login seamless reconnect'],
    },
    {
      name: '24-Hour In-Room Dining & Butler',
      slug: 'room-service',
      category: 'Hospitality',
      description: 'Gourmet dining delivered to your suite within 30 minutes—from midnight comfort classics to multi-course private balcony dinners.',
      hours: '24 Hours Daily',
      location: 'All Guest Rooms & Suites',
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
      highlights: ['30-minute express guarantee', 'Custom dietary curation', 'In-suite breakfast service'],
    },
    {
      name: 'Chauffeur Airport Transfers',
      slug: 'airport-transfers',
      category: 'Transport',
      description: 'Seamless luxury sedan and SUV transfers to and from Sardar Vallabhbhai Patel International Airport (25 mins) with flight-tracking.',
      hours: '24/7 On-Demand',
      location: 'Porte-Cochère Arrival',
      image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
      highlights: ['Mercedes & BMW fleet', 'Meet-and-greet at arrivals', 'Chilled water & Wi-Fi onboard'],
    },
    {
      name: '24/7 Valet & EV Charging Parking',
      slug: 'parking-facilities',
      category: 'Transport',
      description: 'Complimentary covered multi-level parking with round-the-clock valet attendants and dedicated fast EV charging bays.',
      hours: '24/7 Covered Valet',
      location: 'Basement & Courtyard Drive',
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
      highlights: ['200+ covered bays', '4x Type-2 EV fast chargers', '24/7 CCTV security'],
    },
    {
      name: 'Express Laundry & Couture Care',
      slug: 'laundry-services',
      category: 'Services',
      description: 'Same-day eco-friendly dry cleaning, steam pressing, and delicate hand-wash care for business attire and ceremonial silk wear.',
      hours: '7:00 AM – 10:00 PM',
      location: 'In-Room Valet Pickup',
      image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      highlights: ['2-hour express pressing', 'Silk & heritage garment specialists', 'Eco-gentle detergents'],
    },
  ]);

  await DiningMenu.insertMany([
    {
      name: 'Royal Gujarati Breakfast Platter',
      category: 'Breakfast',
      description: 'Warm methi thepla, steamed khaman dhokla, masala chai, seasonal fruits, and artisanal preserves.',
      price: 750,
      isVeg: true,
      isChefSpecial: true,
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Truffle Brioche Eggs Benedict',
      category: 'Breakfast',
      description: 'Poached farm eggs on toasted house brioche with black truffle hollandaise and roasted asparagus.',
      price: 880,
      isVeg: false,
      isChefSpecial: false,
      image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Aurelia Heritage Royal Thali',
      category: 'Lunch',
      description: 'Twelve curated regional delicacies including paneer bhurji, dal makhani, saffron pulao, assorted rotis, and rabri.',
      price: 1650,
      isVeg: true,
      isChefSpecial: true,
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Chargrilled Malabar Prawns',
      category: 'Lunch',
      description: 'Jumbo tiger prawns marinated in Tellicherry pepper, curry leaf butter, and served with herb quinoa.',
      price: 1950,
      isVeg: false,
      isChefSpecial: false,
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Slow-Braised Kashmiri Rogan Josh',
      category: 'Dinner',
      description: 'Tender lamb shank simmered for 8 hours with Kashmiri saffron, fennel, and cardamom, paired with flaky warqi paratha.',
      price: 2150,
      isVeg: false,
      isChefSpecial: true,
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Smoked Burrata & Heirloom Flatbread',
      category: 'Dinner',
      description: 'Wood-fired sourdough flatbread topped with creamy burrata, confit cherry tomatoes, basil oil, and aged balsamic.',
      price: 1350,
      isVeg: true,
      isChefSpecial: false,
      image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Saffron & Rose Sparkler',
      category: 'Beverages',
      description: 'Handcrafted zero-proof botanical cooler infused with Pampore saffron, Damascus rosewater, and sparkling citrus.',
      price: 490,
      isVeg: true,
      isChefSpecial: true,
      image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: '24K Gold Leaf Pistachio Kulfi',
      category: 'Desserts',
      description: 'Slow-reduced saffron milk kulfi crusted with roasted Iranian pistachios, cardamom crumble, and edible gold leaf.',
      price: 680,
      isVeg: true,
      isChefSpecial: true,
      image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
    },
  ]);

  await Offer.insertMany([
    {
      title: 'Royal Weekend Escape',
      code: 'WEEKEND20',
      discountPercent: 20,
      maxDiscount: 8000,
      minNights: 2,
      validUntil: new Date('2027-12-31'),
      description: 'Enjoy 20% off room tariffs on stays of 2 nights or more, including complimentary breakfast at Saffron & Stone.',
      badge: '20% OFF',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
      active: true,
    },
    {
      title: 'Aurelia Signature Welcome',
      code: 'AURELIA15',
      discountPercent: 15,
      maxDiscount: 6000,
      minNights: 1,
      validUntil: new Date('2027-12-31'),
      description: '15% instant privilege on your online reservation across all Deluxe, Executive, and Suite categories.',
      badge: '15% OFF',
      image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      active: true,
    },
    {
      title: 'Extended Heritage Retreat',
      code: 'STAYLONG10',
      discountPercent: 10,
      maxDiscount: 12000,
      minNights: 3,
      validUntil: new Date('2027-12-31'),
      description: 'Stay 3+ nights and receive 10% savings plus complimentary airport pickup and late 2:00 PM check-out.',
      badge: '10% OFF + PERKS',
      image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
      active: true,
    },
  ]);

  await Review.insertMany([
    {
      guestName: 'Rohan & Meera Shah',
      guestLocation: 'Mumbai, India',
      roomCategory: 'Luxury Suite',
      rating: 5,
      title: 'Palatial calm with effortless modern service',
      comment: 'From the rosewater welcome in the marble lobby to our sunset dinner by the infinity pool, every detail felt thoughtful and unhurried.',
    },
    {
      guestName: 'Dr. Kavita Deshmukh',
      guestLocation: 'Pune, India',
      roomCategory: 'Executive Room',
      rating: 5,
      title: 'Best business-leisure hotel in Gandhinagar',
      comment: 'Flawless Wi-Fi, silent rooms, and the Club Lounge breakfast is outstanding. Checking in and out took less than two minutes.',
    },
    {
      guestName: 'Siddharth Kapoor',
      guestLocation: 'New Delhi, India',
      roomCategory: 'Family Suite',
      rating: 5,
      title: 'Wonderful family weekend getaway',
      comment: 'The Family Suite gave our kids their own space while keeping us all connected. The Royal Gujarati Thali at Saffron & Stone is a must-try.',
    },
    {
      guestName: 'Elena & Thomas Vance',
      guestLocation: 'London, UK',
      roomCategory: 'Premium Room',
      rating: 5,
      title: 'Architectural beauty and warm Gujarati hospitality',
      comment: 'The sandstone latticework and tranquil courtyards are breathtaking. Prana Spa’s Abhyanga massage was the highlight of our trip.',
    },
  ]);

  await GalleryItem.insertMany([
    { title: 'Grand Sandstone Facade', category: 'Exterior', imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', caption: 'Illuminated heritage portico at dusk' },
    { title: 'Twilight Courtyard & Resort', category: 'Exterior', imageUrl: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80', caption: 'Central reflection courtyard and palms' },
    { title: 'Marble Reception Atrium', category: 'Lobby', imageUrl: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80', caption: 'Double-height lobby lounge with brass chandeliers' },
    { title: 'Presidential Luxury Suite', category: 'Rooms', imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80', caption: 'Top-floor suite with panoramic riverfront views' },
    { title: 'Sabarmati Deluxe Room', category: 'Rooms', imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80', caption: 'Warm ivory linens and bespoke teak headboards' },
    { title: 'Saffron & Stone Dining Room', category: 'Dining', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80', caption: 'Intimate evening dining atmosphere' },
    { title: 'Infinity Pool & Cabanas', category: 'Pool', imageUrl: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80', caption: 'Temperature-controlled 35m infinity pool' },
    { title: 'The Darbar Grand Ballroom', category: 'Events', imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80', caption: 'Royal celebrations, weddings, and galas' },
    { title: 'Prana Ayurveda Sanctuary', category: 'Facilities', imageUrl: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80', caption: 'Private wellness & hydrotherapy suites' },
  ]);

  // Seed 3 realistic bookings + payments for dashboard visualization
  const today = new Date();
  const d1In = new Date(today); d1In.setDate(today.getDate() + 4); d1In.setUTCHours(0, 0, 0, 0);
  const d1Out = new Date(today); d1Out.setDate(today.getDate() + 6); d1Out.setUTCHours(0, 0, 0, 0);

  const d2In = new Date(today); d2In.setDate(today.getDate() - 1); d2In.setUTCHours(0, 0, 0, 0);
  const d2Out = new Date(today); d2Out.setDate(today.getDate() + 2); d2Out.setUTCHours(0, 0, 0, 0);

  const d3In = new Date(today); d3In.setDate(today.getDate() - 12); d3In.setUTCHours(0, 0, 0, 0);
  const d3Out = new Date(today); d3Out.setDate(today.getDate() - 10); d3Out.setUTCHours(0, 0, 0, 0);

  const b1 = await Booking.create({
    bookingId: 'AUR-2026-1041',
    userId: guestUser._id,
    roomId: rooms[1]._id,
    roomName: rooms[1].name,
    roomCategory: rooms[1].category,
    checkIn: d1In,
    checkOut: d1Out,
    nights: 2,
    guests: 2,
    roomsBooked: 1,
    guestInfo: { name: guestUser.name, email: guestUser.email, phone: guestUser.phone, specialRequests: 'High floor with pool view if possible' },
    pricing: { roomRate: 7400, roomCharges: 14800, taxes: 1776, serviceCharge: 740, addOnsTotal: 0, discount: 2220, couponCode: 'AURELIA15', totalAmount: 15096 },
    status: 'Confirmed',
    paymentStatus: 'Paid',
    paymentMethod: 'Razorpay Card',
    paymentId: 'pay_sandbox_1041',
  });

  const b2 = await Booking.create({
    bookingId: 'AUR-2026-1038',
    userId: guestUser2._id,
    roomId: rooms[5]._id,
    roomName: rooms[5].name,
    roomCategory: rooms[5].category,
    checkIn: d2In,
    checkOut: d2Out,
    nights: 3,
    guests: 2,
    roomsBooked: 1,
    guestInfo: { name: guestUser2.name, email: guestUser2.email, phone: guestUser2.phone, specialRequests: 'Airport pickup at 4 PM' },
    pricing: { roomRate: 26500, roomCharges: 79500, taxes: 14310, serviceCharge: 3975, addOnsTotal: 0, discount: 0, couponCode: '', totalAmount: 97785 },
    status: 'Checked-In',
    paymentStatus: 'Paid',
    paymentMethod: 'UPI',
    paymentId: 'pay_sandbox_1038',
  });

  const b3 = await Booking.create({
    bookingId: 'AUR-2026-1019',
    userId: guestUser._id,
    roomId: rooms[2]._id,
    roomName: rooms[2].name,
    roomCategory: rooms[2].category,
    checkIn: d3In,
    checkOut: d3Out,
    nights: 2,
    guests: 1,
    roomsBooked: 1,
    guestInfo: { name: guestUser.name, email: guestUser.email, phone: guestUser.phone, specialRequests: 'Early check-in requested' },
    pricing: { roomRate: 9800, roomCharges: 19600, taxes: 3528, serviceCharge: 980, addOnsTotal: 0, discount: 0, couponCode: '', totalAmount: 24108 },
    status: 'Checked-Out',
    paymentStatus: 'Paid',
    paymentMethod: 'Razorpay Card',
    paymentId: 'pay_sandbox_1019',
  });

  await Payment.insertMany([
    {
      bookingRef: b1._id,
      bookingId: b1.bookingId,
      userId: guestUser._id,
      customerName: guestUser.name,
      customerEmail: guestUser.email,
      amount: b1.pricing.totalAmount,
      method: 'Razorpay Card',
      mode: 'sandbox',
      razorpayOrderId: 'order_sandbox_1041',
      razorpayPaymentId: 'pay_sandbox_1041',
      invoiceNumber: 'INV-AUR-2026-001',
      status: 'Paid',
    },
    {
      bookingRef: b2._id,
      bookingId: b2.bookingId,
      userId: guestUser2._id,
      customerName: guestUser2.name,
      customerEmail: guestUser2.email,
      amount: b2.pricing.totalAmount,
      method: 'UPI',
      mode: 'sandbox',
      razorpayOrderId: 'order_sandbox_1038',
      razorpayPaymentId: 'pay_sandbox_1038',
      invoiceNumber: 'INV-AUR-2026-002',
      status: 'Paid',
    },
    {
      bookingRef: b3._id,
      bookingId: b3.bookingId,
      userId: guestUser._id,
      customerName: guestUser.name,
      customerEmail: guestUser.email,
      amount: b3.pricing.totalAmount,
      method: 'Razorpay Card',
      mode: 'sandbox',
      razorpayOrderId: 'order_sandbox_1019',
      razorpayPaymentId: 'pay_sandbox_1019',
      invoiceNumber: 'INV-AUR-2026-003',
      status: 'Paid',
    },
  ]);

  console.log(`Seed complete! Admin: ${adminUser.email}, Guest: ${guestUser.email}`);
}

module.exports = { seedDatabase };
