import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Users,
  BedDouble,
  Search,
  Star,
  ArrowRight,
  Sparkles,
  Copy,
  Check,
  Shield,
  Award,
  MapPin,
} from 'lucide-react';
import { apiFetch, formatINR, getTodayISO, getTomorrowISO } from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function Home() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [checkIn, setCheckIn] = useState(getTodayISO());
  const [checkOut, setCheckOut] = useState(getTomorrowISO(2));
  const [guests, setGuests] = useState(2);
  const [roomsCount, setRoomsCount] = useState(1);

  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    apiFetch('/rooms').then((r) => setFeaturedRooms((r.rooms || []).filter((rm) => rm.featured).slice(0, 3))).catch(() => {});
    apiFetch('/facilities').then((r) => setFacilities((r.facilities || []).slice(0, 6))).catch(() => {});
    apiFetch('/offers').then((r) => setOffers(r.offers || [])).catch(() => {});
    apiFetch('/reviews').then((r) => setReviews((r.reviews || []).slice(0, 3))).catch(() => {});
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (new Date(checkOut) <= new Date(checkIn)) {
      showToast('Check-out date must be after check-in date.', 'error');
      return;
    }
    navigate(`/rooms?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}&rooms=${roomsCount}`);
  };

  const copyOfferCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Promo code ${code} copied! Apply it at checkout.`);
    setTimeout(() => setCopiedCode(''), 2500);
  };

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          position: 'relative',
          minHeight: '86vh',
          display: 'flex',
          alignItems: 'center',
          color: '#fff',
          backgroundImage:
            'linear-gradient(120deg, rgba(11,19,43,0.82) 0%, rgba(11,19,43,0.45) 55%, rgba(11,19,43,0.72) 100%), url("https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '90px 0 140px',
        }}
      >
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            style={{ maxWidth: 680 }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 999,
                border: '1px solid rgba(226, 199, 141, 0.5)',
                background: 'rgba(11, 19, 43, 0.55)',
                color: '#e2c78d',
                fontSize: '0.78rem',
                fontWeight: 600,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                marginBottom: 20,
              }}
            >
              <MapPin size={14} /> Sabarmati Heritage Boulevard, Gujarat
            </span>
            <h1 className="font-serif" style={{ fontSize: 'clamp(2.8rem, 6vw, 4.6rem)', marginBottom: 18, lineHeight: 1.06 }}>
              The Aurelia Grandeur
            </h1>
            <p style={{ fontSize: '1.12rem', color: 'rgba(255,255,255,0.88)', marginBottom: 30, maxWidth: 590, lineHeight: 1.7 }}>
              Where sandstone courtyard architecture meets tranquil five-star hospitality. Experience curated suites, Ayurvedic wellness, and royal regional dining in the heart of Gujarat.
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link to="/book" className="btn btn-gold" style={{ padding: '14px 30px', fontSize: '1rem' }}>
                Book Now <ArrowRight size={17} />
              </Link>
              <Link to="/rooms" className="btn btn-outline-light" style={{ padding: '14px 28px', fontSize: '1rem' }}>
                Explore Rooms &amp; Suites
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Floating Quick Booking Bar */}
      <div className="container" style={{ marginTop: -68, position: 'relative', zIndex: 20 }}>
        <motion.form
          onSubmit={handleQuickSearch}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{
            background: '#fff',
            borderRadius: 18,
            padding: '22px 26px',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--border)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 16,
            alignItems: 'end',
          }}
        >
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={14} color="#a6833c" /> Check-In Date
            </label>
            <input
              type="date"
              className="form-input"
              min={getTodayISO()}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={14} color="#a6833c" /> Check-Out Date
            </label>
            <input
              type="date"
              className="form-input"
              min={checkIn || getTodayISO()}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={14} color="#a6833c" /> Guests
            </label>
            <select className="form-select" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <BedDouble size={14} color="#a6833c" /> Rooms
            </label>
            <select className="form-select" value={roomsCount} onChange={(e) => setRoomsCount(Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'Room' : 'Rooms'}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ height: 45 }}>
            <Search size={17} /> Search Availability
          </button>
        </motion.form>
      </div>

      {/* Featured Rooms & Suites */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Accommodations</span>
            <h2 className="section-title">Featured Rooms &amp; Suites</h2>
            <p className="section-subtitle">
              Every sanctuary at The Aurelia Grandeur is designed with natural sandstone, bespoke teak, and thoughtful modern comforts.
            </p>
          </div>

          <div className="grid-3">
            {featuredRooms.map((room, i) => (
              <motion.div
                key={room._id}
                className="card card-hover"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div style={{ position: 'relative', height: 240, overflow: 'hidden' }}>
                  <img
                    src={room.images?.[0]}
                    alt={room.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span
                    className="badge badge-gold"
                    style={{ position: 'absolute', top: 14, left: 14, background: 'rgba(11,19,43,0.88)', color: '#e2c78d' }}
                  >
                    {room.category}
                  </span>
                </div>
                <div style={{ padding: 22 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <h3 className="font-serif" style={{ fontSize: '1.45rem', color: 'var(--navy)' }}>{room.name}</h3>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem', fontWeight: 600 }}>
                      <Star size={14} fill="#c8a45d" color="#c8a45d" /> {room.rating}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                    {room.shortDescription || room.description.slice(0, 100)}
                  </p>
                  <div style={{ display: 'flex', gap: 14, fontSize: '0.82rem', color: 'var(--navy)', marginBottom: 18, fontWeight: 500 }}>
                    <span>Up to {room.maxOccupancy} Guests</span>
                    <span>&bull;</span>
                    <span>{room.sizeSqFt} sq.ft</span>
                    <span>&bull;</span>
                    <span>{room.bedType}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div>
                      <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--navy)' }}>
                        {formatINR(room.pricePerNight)}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}> / night</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={`/rooms/${room._id}`} className="btn btn-outline btn-sm">Details</Link>
                      <Link to={`/book?roomId=${room._id}`} className="btn btn-gold btn-sm">Book</Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 38 }}>
            <Link to="/rooms" className="btn btn-primary">
              View All 6 Room Categories <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Hotel Highlights & Facilities */}
      <section className="section" style={{ background: 'var(--beige)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Experiences</span>
            <h2 className="section-title">Signature Facilities &amp; Services</h2>
            <p className="section-subtitle">
              From an infinity courtyard pool and Ayurvedic spa to pillar-less banquet halls, every stay is effortlessly elevated.
            </p>
          </div>

          <div className="grid-3">
            {facilities.map((fac) => (
              <div key={fac._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: 190, overflow: 'hidden' }}>
                  <img src={fac.image} alt={fac.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <span className="badge badge-gold" style={{ alignSelf: 'flex-start', marginBottom: 10 }}>{fac.category}</span>
                  <h3 className="font-serif" style={{ fontSize: '1.35rem', color: 'var(--navy)', marginBottom: 8 }}>{fac.name}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', flex: 1, marginBottom: 12 }}>{fac.description}</p>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--gold-dark)' }}>Hours: {fac.hours}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 36 }}>
            <Link to="/facilities" className="btn btn-outline">
              Explore All 10 Facilities &amp; Services <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Special Offers & Promo Packages */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Exclusive Privileges</span>
            <h2 className="section-title">Special Offers &amp; Packages</h2>
            <p className="section-subtitle">
              Apply any active promotional code directly during your online reservation for instant savings.
            </p>
          </div>

          <div className="grid-3">
            {offers.map((offer) => (
              <div
                key={offer._id}
                className="card"
                style={{
                  background: '#0b132b',
                  color: '#fff',
                  borderColor: 'rgba(200,164,93,0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ position: 'relative', height: 175 }}>
                  <img src={offer.image} alt={offer.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.78 }} />
                  <span className="badge" style={{ position: 'absolute', top: 14, right: 14, background: '#c8a45d', color: '#0b132b', fontWeight: 700 }}>
                    <Sparkles size={12} /> {offer.badge}
                  </span>
                </div>
                <div style={{ padding: 22, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 className="font-serif" style={{ fontSize: '1.45rem', color: '#e2c78d', marginBottom: 8 }}>{offer.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.78)', marginBottom: 18, flex: 1 }}>{offer.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.08)', padding: '10px 14px', borderRadius: 10 }}>
                    <div>
                      <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' }}>Promo Code</div>
                      <strong style={{ letterSpacing: '0.08em', color: '#fff' }}>{offer.code}</strong>
                    </div>
                    <button onClick={() => copyOfferCode(offer.code)} className="btn btn-gold btn-sm">
                      {copiedCode === offer.code ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="section" style={{ background: 'var(--beige)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Guest Impressions</span>
            <h2 className="section-title">Loved by Discerning Travellers</h2>
            <p className="section-subtitle">
              Rated 4.9/5 across verified guest stays for warmth, architecture, and culinary excellence.
            </p>
          </div>

          <div className="grid-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="card" style={{ padding: 26 }}>
                <div style={{ display: 'flex', gap: 3, marginBottom: 12 }}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} size={16} fill="#c8a45d" color="#c8a45d" />
                  ))}
                </div>
                <h4 className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--navy)', marginBottom: 8 }}>
                  &ldquo;{rev.title}&rdquo;
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 18, lineHeight: 1.65 }}>
                  {rev.comment}
                </p>
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, fontSize: '0.84rem' }}>
                  <strong style={{ color: 'var(--navy)' }}>{rev.guestName}</strong>
                  <div style={{ color: 'var(--text-muted)' }}>{rev.guestLocation} &bull; {rev.roomCategory}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginTop: 48, flexWrap: 'wrap', color: 'var(--navy)', fontWeight: 600, fontSize: '0.92rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Award size={18} color="#a6833c" /> Forbes Recommended Heritage Stay</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Shield size={18} color="#a6833c" /> Best Price &amp; Instant Confirmation Guarantee</span>
          </div>
        </div>
      </section>
    </div>
  );
}
