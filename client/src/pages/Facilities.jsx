import React, { useEffect, useState } from 'react';
import { Clock, MapPin, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function Facilities() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/facilities')
      .then((res) => setFacilities(res.facilities || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section style={{ background: '#0b132b', color: '#fff', padding: '56px 0' }}>
        <div className="container">
          <span className="section-kicker" style={{ color: '#e2c78d' }}>Amenities &amp; Hospitality</span>
          <h1 className="font-serif" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', marginBottom: 10 }}>
            Hotel Facilities &amp; Services
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.78)', maxWidth: 640 }}>
            Every detail of your stay—from temperature-controlled swimming and Ayurvedic spa rituals to 24-hour butler service and EV valet parking.
          </p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 50 }}>Loading facilities...</div>
          ) : (
            <div className="grid-2">
              {facilities.map((fac) => (
                <div key={fac._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: 230 }}>
                    <img src={fac.image} alt={fac.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span className="badge" style={{ position: 'absolute', top: 14, left: 14, background: 'rgba(11,19,43,0.88)', color: '#e2c78d' }}>
                      {fac.category}
                    </span>
                  </div>
                  <div style={{ padding: 24, flex: 1 }}>
                    <h2 className="font-serif" style={{ fontSize: '1.6rem', color: 'var(--navy)', marginBottom: 8 }}>{fac.name}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: 14 }}>{fac.description}</p>
                    <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--navy)', fontWeight: 600, marginBottom: 14 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={15} color="#a6833c" /> {fac.hours}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={15} color="#a6833c" /> {fac.location}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {(fac.highlights || []).map((h) => (
                        <div key={h} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.86rem', color: 'var(--text-dark)' }}>
                          <CheckCircle2 size={14} color="#15803d" /> {h}
                        </div>
                      ))}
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
