import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Users, Maximize2, BedDouble, Star, CheckCircle2, Search, RotateCcw } from 'lucide-react';
import { apiFetch, formatINR, getTodayISO, getTomorrowISO } from '../utils/api';

const CATEGORIES = ['All', 'Standard Room', 'Deluxe Room', 'Executive Room', 'Premium Room', 'Family Suite', 'Luxury Suite'];

export default function Rooms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [maxPrice, setMaxPrice] = useState(30000);
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 1);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || getTodayISO());
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || getTomorrowISO(2));

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (category !== 'All') qs.set('category', category);
      if (maxPrice < 30000) qs.set('maxPrice', String(maxPrice));
      if (guests > 1) qs.set('guests', String(guests));
      if (availableOnly) qs.set('availableOnly', 'true');
      if (checkIn && checkOut) {
        qs.set('checkIn', checkIn);
        qs.set('checkOut', checkOut);
      }
      const res = await apiFetch(`/rooms?${qs.toString()}`);
      setRooms(res.rooms || []);
    } catch {
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [category, maxPrice, guests, availableOnly]);

  const resetFilters = () => {
    setCategory('All');
    setMaxPrice(30000);
    setGuests(1);
    setAvailableOnly(false);
    setSearchParams({});
  };

  return (
    <div>
      <section style={{ background: '#0b132b', color: '#fff', padding: '56px 0' }}>
        <div className="container">
          <span className="section-kicker" style={{ color: '#e2c78d' }}>Accommodations</span>
          <h1 className="font-serif" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', marginBottom: 10 }}>
            Rooms &amp; Suites
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.78)', maxWidth: 620 }}>
            Select from six distinct categories—from serene courtyard rooms to our flagship penthouse Luxury Suite.
          </p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          {/* Filters Panel */}
          <div className="card" style={{ padding: 22, marginBottom: 32 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`btn btn-sm ${category === cat ? 'btn-primary' : ''}`}
                  style={category === cat ? {} : { background: 'var(--beige)', color: 'var(--navy)' }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, alignItems: 'end' }}>
              <div className="form-group">
                <label className="form-label">Check-in Date</label>
                <input type="date" className="form-input" min={getTodayISO()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Check-out Date</label>
                <input type="date" className="form-input" min={checkIn} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Min Guests</label>
                <select className="form-select" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n}+ Guests</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Max Price: {formatINR(maxPrice)} / night</label>
                <input
                  type="range"
                  min={5000}
                  max={30000}
                  step={1000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  style={{ accentColor: '#c8a45d' }}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', paddingBottom: 10 }}>
                <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
                Available Only
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={fetchRooms} className="btn btn-gold btn-sm" style={{ flex: 1 }}>
                  <Search size={14} /> Check
                </button>
                <button onClick={resetFilters} className="btn btn-sm" style={{ background: 'var(--beige)' }} title="Reset Filters">
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Room Cards */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Checking room availability...</div>
          ) : rooms.length === 0 ? (
            <div className="card" style={{ padding: 48, textAlign: 'center' }}>
              <h3 className="font-serif" style={{ fontSize: '1.6rem', color: 'var(--navy)', marginBottom: 8 }}>No rooms match your filters</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>Try adjusting the price range, guest capacity, or category filter.</p>
              <button onClick={resetFilters} className="btn btn-primary">Reset All Filters</button>
            </div>
          ) : (
            <div className="grid-2">
              {rooms.map((room) => (
                <div key={room._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: 260 }}>
                    <img src={room.images?.[0]} alt={room.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: 14, left: 14, display: 'flex', gap: 8 }}>
                      <span className="badge" style={{ background: 'rgba(11,19,43,0.9)', color: '#e2c78d' }}>{room.category}</span>
                      <span className={`badge ${room.isAvailableForDates ? 'badge-success' : 'badge-danger'}`}>
                        {room.isAvailableForDates ? `${room.availableCount} Available` : 'Unavailable'}
                      </span>
                    </div>
                  </div>

                  <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                      <h2 className="font-serif" style={{ fontSize: '1.6rem', color: 'var(--navy)' }}>{room.name}</h2>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: '0.9rem' }}>
                        <Star size={15} fill="#c8a45d" color="#c8a45d" /> {room.rating}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', marginBottom: 16 }}>{room.description}</p>

                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.84rem', fontWeight: 600, color: 'var(--navy)', marginBottom: 14 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Users size={15} color="#a6833c" /> Max {room.maxOccupancy} Guests</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><BedDouble size={15} color="#a6833c" /> {room.bedType}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Maximize2 size={15} color="#a6833c" /> {room.sizeSqFt} sq.ft</span>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
                      {(room.amenities || []).slice(0, 5).map((a) => (
                        <span key={a} className="badge badge-navy" style={{ fontSize: '0.73rem' }}>
                          <CheckCircle2 size={11} /> {a}
                        </span>
                      ))}
                    </div>

                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                      <div>
                        <span style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--navy)' }}>{formatINR(room.pricePerNight)}</span>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}> / night + taxes</span>
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <Link to={`/rooms/${room._id}`} className="btn btn-outline btn-sm">View Details</Link>
                        <Link
                          to={`/book?roomId=${room._id}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`}
                          className={`btn btn-gold btn-sm ${!room.isAvailableForDates ? 'disabled' : ''}`}
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
