import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useToast } from '../context/ToastContext';

const FAQS = [
  { q: 'What are the standard check-in and check-out times?', a: 'Check-in begins at 2:00 PM and check-out is until 11:00 AM. Early check-in or late check-out is subject to availability and may incur a half-day tariff.' },
  { q: 'How far is The Aurelia Grandeur from Ahmedabad Airport?', a: 'Sardar Vallabhbhai Patel International Airport (AMD) is approximately 25 minutes away via the Sabarmati Airport Corridor. Private chauffeur transfers can be added during booking.' },
  { q: 'What is your cancellation and refund policy?', a: 'Reservations cancelled at least 48 hours before check-in qualify for a 100% refund. Cancellations within 48 hours of check-in incur a 1-night room charge.' },
  { q: 'Do you offer vegetarian, Jain, and gluten-free dining options?', a: 'Yes, Saffron & Stone offers an extensive vegetarian and Jain kitchen, and our chefs gladly accommodate vegan, gluten-free, and allergen-free requests.' },
];

export default function Contact() {
  const { showToast } = useToast();
  const [config, setConfig] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    apiFetch('/admin/config').then((r) => setConfig(r.config)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiFetch('/inquiries', { method: 'POST', body: JSON.stringify(form) });
      showToast(res.message);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <section style={{ background: '#0b132b', color: '#fff', padding: '56px 0' }}>
        <div className="container">
          <span className="section-kicker" style={{ color: '#e2c78d' }}>Concierge &amp; Support</span>
          <h1 className="font-serif" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', marginBottom: 10 }}>
            Contact &amp; Location
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.78)' }}>
            Our 24/7 concierge team is delighted to assist with bespoke stays, private events, and airport transfers.
          </p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'start', marginBottom: 48 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="card" style={{ padding: 26 }}>
                <h2 className="font-serif" style={{ fontSize: '1.7rem', color: 'var(--navy)', marginBottom: 16 }}>Reach Us Directly</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontSize: '0.94rem' }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <MapPin size={20} color="#a6833c" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Hotel Address</strong>
                      <div style={{ color: 'var(--text-muted)' }}>
                        {config?.address || 'Plot 14, Sabarmati Heritage Boulevard, Gandhinagar - Ahmedabad Highway, Gujarat 382010, India'}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <Phone size={20} color="#a6833c" />
                    <div>
                      <strong>Reservations &amp; Concierge</strong>
                      <div style={{ color: 'var(--text-muted)' }}>{config?.phone || '+91 79 2324 8800'} / {config?.conciergePhone || '+91 79 2324 8899'}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <Mail size={20} color="#a6833c" />
                    <div>
                      <strong>Email</strong>
                      <div style={{ color: 'var(--text-muted)' }}>{config?.email || 'reservations@aureliagrandeur.com'}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <Clock size={20} color="#a6833c" />
                    <div>
                      <strong>Customer Support Hours</strong>
                      <div style={{ color: 'var(--text-muted)' }}>24 Hours Front Desk &amp; Concierge &bull; Events Desk: 9:00 AM – 8:00 PM</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Google Maps Embed */}
              <div className="card" style={{ overflow: 'hidden', height: 290 }}>
                <iframe
                  title="The Aurelia Grandeur Location Map"
                  src="https://www.google.com/maps?q=Gandhinagar,Gujarat,India&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                />
              </div>
            </div>

            {/* Contact Form */}
            <div className="card" style={{ padding: 28 }}>
              <h2 className="font-serif" style={{ fontSize: '1.8rem', color: 'var(--navy)', marginBottom: 8 }}>Send an Inquiry</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 20 }}>
                Planning a stay, conference, or wedding celebration? Write to us and our team will respond promptly.
              </p>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="grid-2" style={{ gap: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject *</label>
                  <input className="form-input" placeholder="Room Inquiry / Event Booking / Airport Transfer" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea rows={4} className="form-textarea" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
                </div>
                <button type="submit" disabled={sending} className="btn btn-gold">
                  <Send size={16} /> {sending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div style={{ maxWidth: 820, margin: '0 auto' }}>
            <h2 className="font-serif" style={{ fontSize: '2rem', color: 'var(--navy)', textAlign: 'center', marginBottom: 22 }}>
              Frequently Asked Questions
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {FAQS.map((f, idx) => (
                <div key={f.q} className="card" style={{ padding: '16px 20px' }}>
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontWeight: 700, color: 'var(--navy)', fontSize: '0.98rem' }}
                  >
                    {f.q}
                    {openFaq === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {openFaq === idx && (
                    <p style={{ marginTop: 10, color: 'var(--text-muted)', fontSize: '0.9rem' }}>{f.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
