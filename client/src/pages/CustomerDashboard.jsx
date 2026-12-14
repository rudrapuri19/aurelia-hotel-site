import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, KeyRound, Printer, XCircle, Award, Plus } from 'lucide-react';
import { apiFetch, formatINR, formatDate } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ReceiptModal from '../components/ReceiptModal';

export default function CustomerDashboard() {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [receiptBooking, setReceiptBooking] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  const loadBookings = () => {
    setLoading(true);
    apiFetch('/bookings/my')
      .then((res) => setBookings(res.bookings || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      const res = await apiFetch(`/bookings/${id}/cancel`, { method: 'PUT', body: JSON.stringify({}) });
      showToast(res.message);
      loadBookings();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(profileForm) });
      updateUserState(res.user);
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/auth/password', { method: 'PUT', body: JSON.stringify(pwForm) });
      showToast(res.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const statusBadge = (status) => {
    const map = {
      Confirmed: 'badge-success',
      'Checked-In': 'badge-info',
      'Checked-Out': 'badge-navy',
      Pending: 'badge-warning',
      Cancelled: 'badge-danger',
      Rejected: 'badge-danger',
    };
    return map[status] || 'badge-navy';
  };

  return (
    <div className="container section-sm">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
        <div>
          <span className="section-kicker">Guest Portal</span>
          <h1 className="font-serif" style={{ fontSize: '2.4rem', color: 'var(--navy)' }}>
            Welcome, {user?.name}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <span>{user?.email}</span>
            <span className="badge badge-gold"><Award size={12} /> {user?.loyaltyTier || 'Classic'} Member</span>
          </div>
        </div>
        <Link to="/book" className="btn btn-gold">
          <Plus size={16} /> New Reservation
        </Link>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <button onClick={() => setTab('bookings')} className={`btn btn-sm ${tab === 'bookings' ? 'btn-primary' : ''}`} style={tab === 'bookings' ? {} : { background: 'var(--beige)' }}>
          <Calendar size={15} /> My Bookings ({bookings.length})
        </button>
        <button onClick={() => setTab('profile')} className={`btn btn-sm ${tab === 'profile' ? 'btn-primary' : ''}`} style={tab === 'profile' ? {} : { background: 'var(--beige)' }}>
          <User size={15} /> Profile Information
        </button>
        <button onClick={() => setTab('password')} className={`btn btn-sm ${tab === 'password' ? 'btn-primary' : ''}`} style={tab === 'password' ? {} : { background: 'var(--beige)' }}>
          <KeyRound size={15} /> Change Password
        </button>
      </div>

      {tab === 'bookings' && (
        loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>Loading your reservations...</div>
        ) : bookings.length === 0 ? (
          <div className="card" style={{ padding: 42, textAlign: 'center' }}>
            <h3 className="font-serif" style={{ fontSize: '1.6rem', color: 'var(--navy)', marginBottom: 8 }}>No reservations yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>Explore our rooms &amp; suites to plan your upcoming stay in Gujarat.</p>
            <Link to="/rooms" className="btn btn-gold">Explore Rooms</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {bookings.map((b) => (
              <div key={b._id} className="card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--navy)' }}>{b.bookingId}</strong>
                    <span className={`badge ${statusBadge(b.status)}`}>{b.status}</span>
                    <span className={`badge ${b.paymentStatus === 'Paid' ? 'badge-success' : b.paymentStatus === 'Refunded' ? 'badge-info' : 'badge-warning'}`}>
                      Payment: {b.paymentStatus}
                    </span>
                  </div>
                  <h3 className="font-serif" style={{ fontSize: '1.45rem', color: 'var(--navy)' }}>{b.roomName}</h3>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {formatDate(b.checkIn)} &rarr; {formatDate(b.checkOut)} &bull; {b.nights} Night(s) &bull; {b.roomsBooked} Room(s) &bull; {b.guests} Guest(s)
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--navy)' }}>{formatINR(b.pricing?.totalAmount)}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setReceiptBooking(b)} className="btn btn-outline btn-sm">
                      <Printer size={14} /> Receipt
                    </button>
                    {['Pending', 'Confirmed'].includes(b.status) && (
                      <button onClick={() => handleCancelBooking(b._id)} className="btn btn-danger btn-sm">
                        <XCircle size={14} /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'profile' && (
        <div className="card" style={{ padding: 28, maxWidth: 620 }}>
          <h2 className="font-serif" style={{ fontSize: '1.7rem', color: 'var(--navy)', marginBottom: 18 }}>Edit Personal Information</h2>
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input className="form-input" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Save Changes</button>
          </form>
        </div>
      )}

      {tab === 'password' && (
        <div className="card" style={{ padding: 28, maxWidth: 500 }}>
          <h2 className="font-serif" style={{ fontSize: '1.7rem', color: 'var(--navy)', marginBottom: 18 }}>Update Account Password</h2>
          <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-input" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password (min 6 chars)</label>
              <input type="password" className="form-input" minLength={6} value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Update Password</button>
          </form>
        </div>
      )}

      {receiptBooking && <ReceiptModal booking={receiptBooking} onClose={() => setReceiptBooking(null)} />}
    </div>
  );
}
