import React, { useEffect, useState } from 'react';
import { UtensilsCrossed, Clock, Sparkles, CalendarCheck } from 'lucide-react';
import { apiFetch, formatINR, getTodayISO } from '../utils/api';
import { useToast } from '../context/ToastContext';

const MENU_TABS = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Beverages', 'Desserts'];

export default function Dining() {
  const { showToast } = useToast();
  const [menu, setMenu] = useState([]);
  const [category, setCategory] = useState('All');
  const [form, setForm] = useState({
    guestName: '',
    email: '',
    phone: '',
    date: getTodayISO(),
    timeSlot: '7:30 PM',
    guests: 2,
    diningArea: 'Saffron & Stone Main Hall',
    specialRequests: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const qs = category !== 'All' ? `?category=${category}` : '';
    apiFetch(`/dining/menu${qs}`).then((res) => setMenu(res.items || [])).catch(() => {});
  }, [category]);

  const handleReserveTable = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/dining/reservations', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      showToast(res.message);
      setForm({ ...form, specialRequests: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section
        style={{
          background: 'linear-gradient(120deg, rgba(11,19,43,0.88), rgba(11,19,43,0.68)), url("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80") center/cover',
          color: '#fff',
          padding: '80px 0',
        }}
      >
        <div className="container">
          <span className="section-kicker" style={{ color: '#e2c78d' }}>Culinary Arts</span>
          <h1 className="font-serif" style={{ fontSize: 'clamp(2.3rem, 4.5vw, 3.4rem)', marginBottom: 12 }}>
            Saffron &amp; Stone Restaurant
          </h1>
          <p style={{ maxWidth: 640, color: 'rgba(255,255,255,0.85)', marginBottom: 20 }}>
            Celebrating royal Gujarati heritage thalis, slow-simmered Indian classics, and contemporary global plates crafted from local farm harvests.
          </p>
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', fontSize: '0.88rem', color: '#e2c78d' }}>
            <span><Clock size={15} style={{ display: 'inline', marginRight: 6 }} /> Breakfast: 7:00 AM – 10:30 AM</span>
            <span><Clock size={15} style={{ display: 'inline', marginRight: 6 }} /> Lunch: 12:30 PM – 3:30 PM</span>
            <span><Clock size={15} style={{ display: 'inline', marginRight: 6 }} /> Dinner: 7:00 PM – 11:30 PM</span>
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
            <div>
              <h2 className="font-serif" style={{ fontSize: '2.1rem', color: 'var(--navy)' }}>Curated Menu</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>Freshly prepared to order by Executive Chef Devendra Solanki.</p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {MENU_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setCategory(tab)}
                  className={`btn btn-sm ${category === tab ? 'btn-primary' : ''}`}
                  style={category === tab ? {} : { background: 'var(--beige)', color: 'var(--navy)' }}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: 56 }}>
            {menu.map((item) => (
              <div key={item._id} className="card" style={{ display: 'flex', gap: 16, padding: 14, alignItems: 'center' }}>
                <img src={item.image} alt={item.name} style={{ width: 112, height: 112, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--navy)' }}>{item.name}</h3>
                    <strong style={{ color: 'var(--navy)', fontSize: '1.05rem' }}>{formatINR(item.price)}</strong>
                  </div>
                  <div style={{ display: 'flex', gap: 6, margin: '4px 0 8px' }}>
                    <span className={`badge ${item.isVeg ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.7rem' }}>
                      {item.isVeg ? 'Vegetarian' : 'Non-Veg'}
                    </span>
                    <span className="badge badge-navy" style={{ fontSize: '0.7rem' }}>{item.category}</span>
                    {item.isChefSpecial && (
                      <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}><Sparkles size={10} /> Chef&apos;s Special</span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Table Reservation Form */}
          <div className="card" style={{ padding: 32, background: 'var(--beige)', borderColor: 'var(--gold)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <UtensilsCrossed size={22} color="#a6833c" />
              <h2 className="font-serif" style={{ fontSize: '2rem', color: 'var(--navy)' }}>Reserve a Table</h2>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>Book your preferred dining setting at Saffron &amp; Stone or our Poolside Terrace.</p>

            <form onSubmit={handleReserveTable} className="grid-3" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Guest Name *</label>
                <input className="form-input" value={form.guestName} onChange={(e) => setForm({ ...form, guestName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-input" min={getTodayISO()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Time Slot *</label>
                <select className="form-select" value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}>
                  {['8:30 AM', '1:00 PM', '2:00 PM', '7:30 PM', '8:30 PM', '9:30 PM'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Guests</label>
                <input type="number" min={1} max={20} className="form-input" value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Dining Area</label>
                <select className="form-select" value={form.diningArea} onChange={(e) => setForm({ ...form, diningArea: e.target.value })}>
                  <option>Saffron &amp; Stone Main Hall</option>
                  <option>Poolside Terrace</option>
                  <option>Private Chef Lounge</option>
                  <option>Rooftop Sky Deck</option>
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Dietary Notes / Occasion</label>
                <input className="form-input" placeholder="Jain options, anniversary setup, etc." value={form.specialRequests} onChange={(e) => setForm({ ...form, specialRequests: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  <CalendarCheck size={16} /> {submitting ? 'Confirming...' : 'Confirm Table Reservation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
