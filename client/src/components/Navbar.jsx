import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Crown, User, ShieldCheck, LogOut, CalendarCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/rooms', label: 'Rooms & Suites' },
  { to: '/facilities', label: 'Facilities' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/dining', label: 'Dining' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <header
      className="no-print"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        background: 'rgba(11, 19, 43, 0.96)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(200, 164, 93, 0.25)',
        color: '#fff',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 76,
          gap: 16,
        }}
      >
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: '1.5px solid #c8a45d',
              display: 'grid',
              placeItems: 'center',
              background: 'rgba(200, 164, 93, 0.12)',
            }}
          >
            <Crown size={20} color="#e2c78d" />
          </div>
          <div>
            <div className="font-serif" style={{ fontSize: '1.3rem', fontWeight: 700, letterSpacing: '0.03em', color: '#fff' }}>
              THE AURELIA
            </div>
            <div style={{ fontSize: '0.62rem', letterSpacing: '0.26em', color: '#e2c78d', textTransform: 'uppercase' }}>
              Grandeur &amp; Resort
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                fontSize: '0.88rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#e2c78d' : 'rgba(255,255,255,0.86)',
                borderBottom: isActive ? '2px solid #c8a45d' : '2px solid transparent',
                paddingBottom: 4,
                transition: 'color 0.2s',
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-outline-light btn-sm">
                Login
              </Link>
              <Link to="/book" className="btn btn-gold btn-sm">
                <CalendarCheck size={15} /> Book Now
              </Link>
            </>
          ) : (
            <>
              {isAdmin && (
                <Link to="/admin" className="btn btn-gold btn-sm">
                  <ShieldCheck size={15} /> Admin Panel
                </Link>
              )}
              <Link to="/dashboard" className="btn btn-outline-light btn-sm">
                <User size={15} /> {user.name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                title="Sign Out"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.25)',
                  color: '#fff',
                  borderRadius: 8,
                  padding: 7,
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <LogOut size={16} />
              </button>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          className="mobile-menu-btn"
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
          style={{
            display: 'none',
            background: 'none',
            border: '1px solid rgba(255,255,255,0.25)',
            color: '#fff',
            borderRadius: 8,
            padding: 8,
            cursor: 'pointer',
          }}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div
          style={{
            background: '#0b132b',
            borderTop: '1px solid rgba(200, 164, 93, 0.2)',
            padding: '16px 24px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              style={({ isActive }) => ({
                padding: '8px 0',
                fontSize: '0.96rem',
                color: isActive ? '#e2c78d' : '#fff',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
              })}
            >
              {item.label}
            </NavLink>
          ))}
          <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
            {!isAuthenticated ? (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="btn btn-outline-light btn-sm">
                  Login / Register
                </Link>
                <Link to="/book" onClick={() => setOpen(false)} className="btn btn-gold btn-sm">
                  Book Now
                </Link>
              </>
            ) : (
              <>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setOpen(false)} className="btn btn-gold btn-sm">
                    Admin Panel
                  </Link>
                )}
                <Link to="/dashboard" onClick={() => setOpen(false)} className="btn btn-outline-light btn-sm">
                  My Dashboard
                </Link>
                <button onClick={handleLogout} className="btn btn-danger btn-sm">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 1024px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: inline-flex !important; }
        }
      `}</style>
    </header>
  );
}
