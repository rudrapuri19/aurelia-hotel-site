import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Compass, HeartHandshake, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

export default function About() {
  const pillars = [
    { icon: Sparkles, title: 'Architectural Heritage', desc: 'Inspired by Gujarat’s stepwells and carved sandstone havelis, reimagined with clean contemporary lines.' },
    { icon: HeartHandshake, title: 'Intuitive Hospitality', desc: 'A 24-hour concierge, personalized pillow menus, and warm Gujarati Atithi Devo Bhava service.' },
    { icon: Compass, title: 'Prime Connectivity', desc: '15 minutes from GIFT City & Gandhinagar Secretariat, and 25 minutes from Ahmedabad International Airport.' },
    { icon: ShieldCheck, title: 'Sustainable Luxury', desc: 'Solar-heated infinity pools, zero single-use plastics in suites, and farm-to-table regional sourcing.' },
  ];

  const awards = [
    { year: '2026', title: 'Best Luxury Heritage Resort — Western India', org: 'Hospitality Guild Awards' },
    { year: '2025', title: '5-Star Culinary Excellence (Saffron & Stone)', org: 'Indian Gastronomy Forum' },
    { year: '2025', title: 'Travellers’ Choice Best of the Best', org: 'Global Guest Index (4.9/5)' },
  ];

  return (
    <div>
      <section
        style={{
          background: 'linear-gradient(120deg, rgba(11,19,43,0.88), rgba(28,37,65,0.75)), url("https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80") center/cover',
          color: '#fff',
          padding: '88px 0',
        }}
      >
        <div className="container">
          <span className="section-kicker" style={{ color: '#e2c78d' }}>Our Story</span>
          <h1 className="font-serif" style={{ fontSize: 'clamp(2.4rem, 4.5vw, 3.6rem)', marginBottom: 16 }}>
            A Sanctuary of Heritage &amp; Modern Grace
          </h1>
          <p style={{ maxWidth: 680, fontSize: '1.08rem', color: 'rgba(255,255,255,0.86)' }}>
            Founded along the tranquil Sabarmati corridor between Ahmedabad and Gandhinagar, The Aurelia Grandeur is an intimate 28-key luxury estate celebrating timeless Indian craftsmanship.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span className="section-kicker">History &amp; Philosophy</span>
            <h2 className="section-title" style={{ fontSize: '2.4rem' }}>Crafted for Quiet Contemplation &amp; Grand Celebrations</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
              Conceived by master architects and local stone artisans in 2019, The Aurelia Grandeur was built around three serene lotus courtyards using locally quarried Dhrangadhra sandstone, reclaimed Burma teak, and hand-loomed textiles.
            </p>
            <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
              Whether hosting international diplomats, corporate retreats near GIFT City, or multi-generational destination weddings, our team blends unhurried grace with effortless digital convenience.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ background: 'var(--beige)', padding: 18, borderRadius: 12 }}>
                <h4 className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--navy)', marginBottom: 6 }}>Our Mission</h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Deliver deeply personal, memorable stays rooted in local culture, culinary mastery, and seamless care.
                </p>
              </div>
              <div style={{ background: 'var(--beige)', padding: 18, borderRadius: 12 }}>
                <h4 className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--navy)', marginBottom: 6 }}>Our Vision</h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  To stand as Gujarat’s benchmark luxury sanctuary where heritage aesthetics and modern sustainability thrive together.
                </p>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <img
              src="https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=800&q=80"
              alt="Marble Lobby"
              style={{ borderRadius: 14, height: 280, width: '100%', objectFit: 'cover' }}
            />
            <img
              src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80"
              alt="Courtyard Dusk"
              style={{ borderRadius: 14, height: 280, width: '100%', objectFit: 'cover', marginTop: 28 }}
            />
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--beige)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Why Choose Aurelia</span>
            <h2 className="section-title">The Aurelia Difference</h2>
          </div>
          <div className="grid-4">
            {pillars.map((p) => (
              <div key={p.title} className="card" style={{ padding: 24 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(200,164,93,0.16)', display: 'grid', placeItems: 'center', marginBottom: 14 }}>
                  <p.icon size={22} color="#a6833c" />
                </div>
                <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: 8 }}>{p.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Recognition</span>
            <h2 className="section-title">Awards &amp; Milestones</h2>
          </div>
          <div className="grid-3">
            {awards.map((a) => (
              <div key={a.title} className="card" style={{ padding: 24, borderTop: '3px solid var(--gold)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-dark)', fontWeight: 700, marginBottom: 8 }}>
                  <Award size={18} /> {a.year}
                </div>
                <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: 6 }}>{a.title}</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{a.org}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link to="/rooms" className="btn btn-primary">
              Browse Rooms &amp; Suites <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
