import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, MapPin, Phone, Mail, Globe, Share2, MessageCircle, ExternalLink, Clock } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function Footer() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    apiFetch('/admin/config').then((r) => setConfig(r.config)).catch(() => {});
  }, []);

  return (
    <footer className="no-print" style={{ background: '#0b132b', color: 'rgba(255,255,255,0.82)', paddingTop: 68, borderTop: '2px solid #c8a45d' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 40, paddingBottom: 48 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <Crown size={24} color="#e2c78d" />
            <span className="font-serif" style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 700 }}>
              {config?.hotelName || 'The Aurelia Grandeur'}
            </span>
          </div>
          <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.7)', marginBottom: 18 }}>
            {config?.aboutSummary || 'Set along the serene Sabarmati corridor between Ahmedabad and Gandhinagar, blending royal Gujarati courtyard architecture with five-star hospitality.'}
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            {[
              { icon: Globe, href: config?.socialLinks?.instagram || 'https://instagram.com', label: 'Instagram' },
              { icon: Share2, href: config?.socialLinks?.facebook || 'https://facebook.com', label: 'Facebook' },
              { icon: MessageCircle, href: config?.socialLinks?.twitter || 'https://x.com', label: 'X' },
              { icon: ExternalLink, href: config?.socialLinks?.linkedin || 'https://linkedin.com', label: 'LinkedIn' },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                title={s.label}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: '1px solid rgba(200,164,93,0.4)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#e2c78d',
                }}
              >
                <s.icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-serif" style={{ fontSize: '1.25rem', color: '#e2c78d', marginBottom: 16 }}>
            Quick Navigation
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.9rem' }}>
            <li><Link to="/rooms">Rooms &amp; Suites</Link></li>
            <li><Link to="/book">Reserve Your Stay</Link></li>
            <li><Link to="/dining">Saffron &amp; Stone Dining</Link></li>
            <li><Link to="/facilities">Facilities &amp; Spa</Link></li>
            <li><Link to="/gallery">Photo Gallery</Link></li>
            <li><Link to="/about">Our Heritage</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif" style={{ fontSize: '1.25rem', color: '#e2c78d', marginBottom: 16 }}>
            Policies &amp; Guest Care
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.9rem' }}>
            <li><Link to="/policies#cancellation">Cancellation &amp; Refund Policy</Link></li>
            <li><Link to="/policies#privacy">Privacy Policy</Link></li>
            <li><Link to="/policies#terms">Terms &amp; Conditions</Link></li>
            <li><Link to="/contact">Concierge &amp; FAQs</Link></li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 6, color: '#e2c78d' }}>
              <Clock size={15} /> Check-in: {config?.checkInTime || '2:00 PM'} | Check-out: {config?.checkOutTime || '11:00 AM'}
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif" style={{ fontSize: '1.25rem', color: '#e2c78d', marginBottom: 16 }}>
            Contact Us
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.89rem' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <MapPin size={17} color="#e2c78d" style={{ flexShrink: 0, marginTop: 3 }} />
              <span>{config?.address || 'Plot 14, Sabarmati Heritage Boulevard, Gandhinagar - Ahmedabad Highway, Gujarat 382010'}</span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Phone size={16} color="#e2c78d" />
              <span>{config?.phone || '+91 79 2324 8800'}</span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Mail size={16} color="#e2c78d" />
              <span>{config?.email || 'reservations@aureliagrandeur.com'}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '20px 0', fontSize: '0.84rem', color: 'rgba(255,255,255,0.58)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <span>&copy; {new Date().getFullYear()} {config?.hotelName || 'The Aurelia Grandeur'}. All rights reserved.</span>
          <span>Gujarat Luxury Hospitality &bull; Razorpay Sandbox Ready</span>
        </div>
      </div>
    </footer>
  );
}
