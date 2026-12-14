import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, BedDouble, Maximize2, Eye, CheckCircle2, Star, CalendarCheck } from 'lucide-react';
import { apiFetch, formatINR, getTodayISO, getTomorrowISO } from '../utils/api';
import AvailabilityCalendar from '../components/AvailabilityCalendar';

export default function RoomDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [bookedRanges, setBookedRanges] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [checkIn, setCheckIn] = useState(getTodayISO());
  const [checkOut, setCheckOut] = useState(getTomorrowISO(2));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/rooms/${id}`)
      .then((res) => {
        setRoom(res.room);
        setBookedRanges(res.bookedRanges || []);
      })
      .catch(() => setRoom(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container section" style={{ textAlign: 'center' }}>Loading room details...</div>;
  if (!room) return <div className="container section" style={{ textAlign: 'center' }}>Room not found. <Link to="/rooms" className="btn btn-primary btn-sm">Back to Rooms</Link></div>;

  return (
    <div className="container section-sm">
      <Link to="/rooms" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--navy)', fontWeight: 600, marginBottom: 22 }}>
        <ArrowLeft size={16} /> Back to Rooms &amp; Suites
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 36, alignItems: 'start' }} className="room-detail-grid">
        <div>
          <div style={{ borderRadius: 16, overflow: 'hidden', height: 420, marginBottom: 14, boxShadow: 'var(--shadow-md)' }}>
            <img src={room.images?.[activeImg] || room.images?.[0]} alt={room.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {room.images?.length > 1 && (
            <div style={{ display: 'flex', gap: 12 }}>
              {room.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImg(idx)}
                  style={{
                    border: activeImg === idx ? '2.5px solid #c8a45d' : '2px solid transparent',
                    borderRadius: 10,
                    overflow: 'hidden',
                    width: 110,
                    height: 76,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}

          <div style={{ marginTop: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span className="badge badge-gold">{room.category}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: '0.9rem' }}>
                <Star size={15} fill="#c8a45d" color="#c8a45d" /> {room.rating} ({room.reviewCount} reviews)
              </span>
            </div>
            <h1 className="font-serif" style={{ fontSize: '2.4rem', color: 'var(--navy)', marginBottom: 12 }}>{room.name}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.75, marginBottom: 24 }}>{room.description}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, background: 'var(--beige)', padding: 18, borderRadius: 14, marginBottom: 24 }}>
              <div><Users size={17} color="#a6833c" /><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Max Occupancy</div><strong>{room.maxOccupancy} Guests</strong></div>
              <div><BedDouble size={17} color="#a6833c" /><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Bedding</div><strong>{room.bedType}</strong></div>
              <div><Maximize2 size={17} color="#a6833c" /><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Room Size</div><strong>{room.sizeSqFt} sq.ft</strong></div>
              <div><Eye size={17} color="#a6833c" /><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>View</div><strong>{room.viewType}</strong></div>
            </div>

            <h3 className="font-serif" style={{ fontSize: '1.5rem', color: 'var(--navy)', marginBottom: 12 }}>In-Room Amenities</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              {(room.amenities || []).map((a) => (
                <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.92rem' }}>
                  <CheckCircle2 size={16} color="#15803d" /> {a}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Availability Calendar + Booking Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 24, borderTop: '4px solid #c8a45d' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
              <div>
                <span style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--navy)' }}>{formatINR(room.pricePerNight)}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}> / night</span>
              </div>
              <span className={`badge ${room.status === 'Available' ? 'badge-success' : 'badge-danger'}`}>{room.status}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Check-in</label>
                <input type="date" className="form-input" min={getTodayISO()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Check-out</label>
                <input type="date" className="form-input" min={checkIn} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
              </div>
            </div>

            <button
              onClick={() => navigate(`/book?roomId=${room._id}&checkIn=${checkIn}&checkOut=${checkOut}`)}
              disabled={room.status !== 'Available'}
              className="btn btn-gold"
              style={{ width: '100%', padding: '13px 20px' }}
            >
              <CalendarCheck size={17} /> Reserve This Room
            </button>
          </div>

          <div>
            <h4 className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--navy)', marginBottom: 10 }}>
              Room Availability Calendar
            </h4>
            <AvailabilityCalendar
              bookedRanges={bookedRanges}
              totalRooms={room.totalRooms}
              onSelectDate={(d) => setCheckIn(d)}
            />
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .room-detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
