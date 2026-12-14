import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { apiFetch } from '../utils/api';

const GALLERY_CATS = ['All', 'Exterior', 'Lobby', 'Rooms', 'Dining', 'Pool', 'Events', 'Facilities'];

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  useEffect(() => {
    const qs = category !== 'All' ? `?category=${category}` : '';
    apiFetch(`/gallery${qs}`).then((res) => setItems(res.items || [])).catch(() => {});
  }, [category]);

  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <div>
      <section style={{ background: '#0b132b', color: '#fff', padding: '56px 0' }}>
        <div className="container">
          <span className="section-kicker" style={{ color: '#e2c78d' }}>Visual Tour</span>
          <h1 className="font-serif" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', marginBottom: 10 }}>
            Property Gallery
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.78)' }}>
            Explore our sandstone courtyards, suites, infinity pool, and grand celebration spaces.
          </p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
            {GALLERY_CATS.map((c) => (
              <button
                key={c}
                onClick={() => { setCategory(c); setLightboxIdx(null); }}
                className={`btn btn-sm ${category === c ? 'btn-primary' : ''}`}
                style={category === c ? {} : { background: 'var(--beige)', color: 'var(--navy)' }}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid-3">
            {items.map((item, idx) => (
              <div
                key={item._id}
                onClick={() => setLightboxIdx(idx)}
                className="card card-hover"
                style={{ cursor: 'pointer', position: 'relative' }}
              >
                <div style={{ height: 240, overflow: 'hidden' }}>
                  <img src={item.imageUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{item.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.caption || item.category}</div>
                  </div>
                  <Maximize2 size={16} color="#a6833c" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(11, 19, 43, 0.92)',
            zIndex: 2500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <button
            onClick={() => setLightboxIdx(null)}
            style={{ position: 'absolute', top: 20, right: 24, background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', borderRadius: '50%', padding: 10, cursor: 'pointer' }}
          >
            <X size={22} />
          </button>

          <button
            onClick={() => setLightboxIdx((lightboxIdx - 1 + items.length) % items.length)}
            style={{ position: 'absolute', left: 20, background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', borderRadius: '50%', padding: 12, cursor: 'pointer' }}
          >
            <ChevronLeft size={24} />
          </button>

          <div style={{ maxWidth: 940, width: '100%', textAlign: 'center', color: '#fff' }}>
            <img
              src={activeItem.imageUrl}
              alt={activeItem.title}
              style={{ maxHeight: '75vh', margin: '0 auto', borderRadius: 14, objectFit: 'contain' }}
            />
            <h3 className="font-serif" style={{ fontSize: '1.6rem', color: '#e2c78d', marginTop: 14 }}>{activeItem.title}</h3>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.92rem' }}>{activeItem.caption}</p>
          </div>

          <button
            onClick={() => setLightboxIdx((lightboxIdx + 1) % items.length)}
            style={{ position: 'absolute', right: 20, background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff', borderRadius: '50%', padding: 12, cursor: 'pointer' }}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </div>
  );
}
