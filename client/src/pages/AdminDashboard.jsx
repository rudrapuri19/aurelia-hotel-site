import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  Users,
  CreditCard,
  Globe,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  LogIn,
  LogOut as LogOutIcon,
  Search,
  Upload,
  Printer,
} from 'lucide-react';
import { apiFetch, formatINR, formatDate } from '../utils/api';
import { useToast } from '../context/ToastContext';
import ReceiptModal from '../components/ReceiptModal';

const TABS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'rooms', label: 'Room Management', icon: BedDouble },
  { id: 'bookings', label: 'Booking Management', icon: CalendarCheck },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'payments', label: 'Payments & Invoices', icon: CreditCard },
  { id: 'website', label: 'Website & Content', icon: Globe },
];

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  // Data states
  const [dashboard, setDashboard] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [offers, setOffers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [config, setConfig] = useState(null);

  // Filters & Modals
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [receiptBooking, setReceiptBooking] = useState(null);

  // Room Form State
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [roomForm, setRoomForm] = useState({
    name: '',
    category: 'Deluxe Room',
    pricePerNight: 8500,
    maxOccupancy: 2,
    bedType: 'King Bed',
    sizeSqFt: 420,
    totalRooms: 4,
    status: 'Available',
    description: '',
    amenities: 'High-Speed Wi-Fi, Smart TV, Rain Shower, Mini Bar',
    imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
  });

  // Website CMS Forms
  const [newOffer, setNewOffer] = useState({
    title: '',
    code: '',
    discountPercent: 15,
    maxDiscount: 5000,
    minNights: 1,
    validUntil: '2027-12-31',
    description: '',
    badge: '15% OFF',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  });
  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Exterior',
    imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    caption: '',
  });

  const loadAll = async () => {
    try {
      const [dashRes, rmRes, bkRes, custRes, payRes, offRes, galRes, inqRes, cfgRes] = await Promise.all([
        apiFetch('/admin/dashboard'),
        apiFetch('/rooms'),
        apiFetch('/bookings'),
        apiFetch('/admin/customers'),
        apiFetch('/payments'),
        apiFetch('/offers?all=true'),
        apiFetch('/gallery'),
        apiFetch('/inquiries'),
        apiFetch('/admin/config'),
      ]);
      setDashboard(dashRes);
      setRooms(rmRes.rooms || []);
      setBookings(bkRes.bookings || []);
      setCustomers(custRes.customers || []);
      setPayments(payRes.payments || []);
      setOffers(offRes.offers || []);
      setGallery(galRes.items || []);
      setInquiries(inqRes.inquiries || []);
      setConfig(cfgRes.config);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await apiFetch('/rooms/upload', { method: 'POST', body: fd });
      setRoomForm((prev) => ({ ...prev, imageUrl: res.imageUrl }));
      showToast('Room image uploaded.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...roomForm,
        pricePerNight: Number(roomForm.pricePerNight),
        maxOccupancy: Number(roomForm.maxOccupancy),
        sizeSqFt: Number(roomForm.sizeSqFt),
        totalRooms: Number(roomForm.totalRooms),
        images: [roomForm.imageUrl],
      };
      if (editingRoomId) {
        await apiFetch(`/rooms/${editingRoomId}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Room updated successfully.');
      } else {
        await apiFetch('/rooms', { method: 'POST', body: JSON.stringify(payload) });
        showToast('New room created.');
      }
      setShowRoomForm(false);
      setEditingRoomId(null);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Delete this room category?')) return;
    try {
      await apiFetch(`/rooms/${id}`, { method: 'DELETE' });
      showToast('Room deleted.');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const startEditRoom = (rm) => {
    setEditingRoomId(rm._id);
    setRoomForm({
      name: rm.name,
      category: rm.category,
      pricePerNight: rm.pricePerNight,
      maxOccupancy: rm.maxOccupancy,
      bedType: rm.bedType,
      sizeSqFt: rm.sizeSqFt,
      totalRooms: rm.totalRooms,
      status: rm.status,
      description: rm.description,
      amenities: (rm.amenities || []).join(', '),
      imageUrl: rm.images?.[0] || '',
    });
    setShowRoomForm(true);
  };

  const handleBookingStatus = async (id, status) => {
    try {
      const res = await apiFetch(`/bookings/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      showToast(res.message);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMarkPaymentPaid = async (id) => {
    try {
      const res = await apiFetch(`/payments/${id}/mark-paid`, { method: 'PUT' });
      showToast(res.message);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/admin/config', { method: 'PUT', body: JSON.stringify(config) });
      setConfig(res.config);
      showToast('Hotel settings saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddOffer = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/offers', { method: 'POST', body: JSON.stringify(newOffer) });
      showToast('Offer added.');
      setNewOffer({ ...newOffer, title: '', code: '', description: '' });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteOffer = async (id) => {
    await apiFetch(`/offers/${id}`, { method: 'DELETE' });
    showToast('Offer removed.');
    loadAll();
  };

  const handleAddGallery = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/gallery', { method: 'POST', body: JSON.stringify(newGallery) });
      showToast('Gallery image added.');
      setNewGallery({ ...newGallery, title: '', caption: '' });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteGallery = async (id) => {
    await apiFetch(`/gallery/${id}`, { method: 'DELETE' });
    showToast('Image deleted.');
    loadAll();
  };

  const handleResolveInquiry = async (id) => {
    await apiFetch(`/inquiries/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'Resolved' }) });
    showToast('Inquiry marked resolved.');
    loadAll();
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = bookingStatusFilter === 'All' || b.status === bookingStatusFilter;
    const q = bookingSearch.toLowerCase();
    const matchesQuery =
      !q ||
      b.bookingId?.toLowerCase().includes(q) ||
      b.guestInfo?.name?.toLowerCase().includes(q) ||
      b.roomName?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const maxCatRev = Math.max(1, ...(dashboard?.categoryRevenue || []).map((c) => c.revenue));

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 76px)', background: 'var(--ivory)' }} className="admin-shell">
      {/* Sidebar */}
      <aside
        className="admin-sidebar"
        style={{
          width: 260,
          background: '#0b132b',
          color: '#fff',
          padding: '26px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          flexShrink: 0,
        }}
      >
        <div style={{ padding: '0 12px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 10 }}>
          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.16em', color: '#e2c78d' }}>
            Management Console
          </div>
          <div className="font-serif" style={{ fontSize: '1.35rem', fontWeight: 700 }}>Aurelia Admin</div>
        </div>

        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                padding: '11px 14px',
                borderRadius: 10,
                border: 'none',
                background: active ? 'rgba(200,164,93,0.18)' : 'transparent',
                color: active ? '#e2c78d' : 'rgba(255,255,255,0.78)',
                fontWeight: active ? 600 : 500,
                fontSize: '0.9rem',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <t.icon size={18} /> {t.label}
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '28px 32px', overflowX: 'auto' }}>
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && dashboard && (
          <div>
            <h1 className="font-serif" style={{ fontSize: '2.2rem', color: 'var(--navy)', marginBottom: 20 }}>
              Hotel Operations Overview
            </h1>

            <div className="grid-4" style={{ marginBottom: 28 }}>
              <div className="card" style={{ padding: 20, borderLeft: '4px solid #c8a45d' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Revenue (Paid)</div>
                <div style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--navy)', marginTop: 4 }}>
                  {formatINR(dashboard.stats.totalRevenue)}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Pending: {formatINR(dashboard.stats.pendingRevenue)}
                </div>
              </div>

              <div className="card" style={{ padding: 20, borderLeft: '4px solid #0b132b' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Bookings</div>
                <div style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--navy)', marginTop: 4 }}>
                  {dashboard.stats.totalBookings}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#15803d' }}>Live reservations</div>
              </div>

              <div className="card" style={{ padding: 20, borderLeft: '4px solid #15803d' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Room Availability</div>
                <div style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--navy)', marginTop: 4 }}>
                  {dashboard.stats.availableRooms} / {dashboard.stats.totalRoomInventory}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Occupied: {dashboard.stats.occupiedRooms} ({dashboard.stats.occupancyRate}%)
                </div>
              </div>

              <div className="card" style={{ padding: 20, borderLeft: '4px solid #1e40af' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Registered Guests</div>
                <div style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--navy)', marginTop: 4 }}>
                  {dashboard.stats.totalCustomers}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Active member profiles</div>
              </div>
            </div>

            {/* Interactive Charts Row */}
            <div className="grid-2" style={{ marginBottom: 28 }}>
              <div className="card" style={{ padding: 22 }}>
                <h3 className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--navy)', marginBottom: 16 }}>
                  Revenue by Room Category
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(dashboard.categoryRevenue || []).map((c) => (
                    <div key={c.category}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                        <strong>{c.category}</strong>
                        <span>{formatINR(c.revenue)}</span>
                      </div>
                      <div style={{ height: 10, background: 'var(--beige)', borderRadius: 999, overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.round((c.revenue / maxCatRev) * 100)}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #0b132b, #c8a45d)',
                            borderRadius: 999,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: 22 }}>
                <h3 className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--navy)', marginBottom: 16 }}>
                  Reservation Status Breakdown
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {Object.entries(dashboard.statusBreakdown || {}).map(([st, count]) => (
                    <div key={st} style={{ background: 'var(--ivory)', padding: 14, borderRadius: 10, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{st}</div>
                      <strong style={{ fontSize: '1.4rem', color: 'var(--navy)' }}>{count}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Reservations */}
            <div className="card" style={{ padding: 22 }}>
              <h3 className="font-serif" style={{ fontSize: '1.45rem', color: 'var(--navy)', marginBottom: 14 }}>Recent Reservations</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px' }}>Booking ID</th>
                      <th style={{ padding: '10px 8px' }}>Guest</th>
                      <th style={{ padding: '10px 8px' }}>Room</th>
                      <th style={{ padding: '10px 8px' }}>Dates</th>
                      <th style={{ padding: '10px 8px' }}>Amount</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(dashboard.recentBookings || []).map((b) => (
                      <tr key={b._id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 700 }}>{b.bookingId}</td>
                        <td style={{ padding: '10px 8px' }}>{b.guestInfo?.name}</td>
                        <td style={{ padding: '10px 8px' }}>{b.roomName}</td>
                        <td style={{ padding: '10px 8px' }}>{formatDate(b.checkIn)} – {formatDate(b.checkOut)}</td>
                        <td style={{ padding: '10px 8px', fontWeight: 600 }}>{formatINR(b.pricing?.totalAmount)}</td>
                        <td style={{ padding: '10px 8px' }}><span className="badge badge-navy">{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ROOM MANAGEMENT TAB */}
        {activeTab === 'rooms' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
              <h1 className="font-serif" style={{ fontSize: '2.2rem', color: 'var(--navy)' }}>Room Management</h1>
              <button
                onClick={() => {
                  setEditingRoomId(null);
                  setShowRoomForm(!showRoomForm);
                }}
                className="btn btn-gold"
              >
                <Plus size={16} /> {showRoomForm ? 'Close Form' : 'Add New Room'}
              </button>
            </div>

            {showRoomForm && (
              <form onSubmit={handleSaveRoom} className="card" style={{ padding: 24, marginBottom: 24 }}>
                <h3 className="font-serif" style={{ fontSize: '1.5rem', marginBottom: 16 }}>
                  {editingRoomId ? 'Edit Room Details' : 'Create New Room Category'}
                </h3>
                <div className="grid-3" style={{ gap: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Room Name *</label>
                    <input className="form-input" value={roomForm.name} onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className="form-select" value={roomForm.category} onChange={(e) => setRoomForm({ ...roomForm, category: e.target.value })}>
                      {['Standard Room', 'Deluxe Room', 'Executive Room', 'Premium Room', 'Family Suite', 'Luxury Suite'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price Per Night (INR) *</label>
                    <input type="number" className="form-input" value={roomForm.pricePerNight} onChange={(e) => setRoomForm({ ...roomForm, pricePerNight: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Occupancy</label>
                    <input type="number" className="form-input" value={roomForm.maxOccupancy} onChange={(e) => setRoomForm({ ...roomForm, maxOccupancy: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bed Type</label>
                    <input className="form-input" value={roomForm.bedType} onChange={(e) => setRoomForm({ ...roomForm, bedType: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Size (sq.ft) &amp; Inventory</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input type="number" className="form-input" placeholder="SqFt" value={roomForm.sizeSqFt} onChange={(e) => setRoomForm({ ...roomForm, sizeSqFt: e.target.value })} />
                      <input type="number" className="form-input" placeholder="Qty" value={roomForm.totalRooms} onChange={(e) => setRoomForm({ ...roomForm, totalRooms: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={roomForm.status} onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}>
                      <option>Available</option>
                      <option>Maintenance</option>
                      <option>Occupied</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Room Image URL or Upload</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input className="form-input" value={roomForm.imageUrl} onChange={(e) => setRoomForm({ ...roomForm, imageUrl: e.target.value })} />
                      <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} /> Upload
                        <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                      </label>
                    </div>
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Amenities (comma-separated)</label>
                    <input className="form-input" value={roomForm.amenities} onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Description *</label>
                    <textarea rows={3} className="form-textarea" value={roomForm.description} onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ marginTop: 14 }}>
                  {editingRoomId ? 'Save Room Updates' : 'Create Room'}
                </button>
              </form>
            )}

            <div className="grid-2">
              {rooms.map((rm) => (
                <div key={rm._id} className="card" style={{ display: 'flex', gap: 16, padding: 16, alignItems: 'center' }}>
                  <img src={rm.images?.[0]} alt={rm.name} style={{ width: 120, height: 100, borderRadius: 10, objectFit: 'cover' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-gold">{rm.category}</span>
                      <span className={`badge ${rm.status === 'Available' ? 'badge-success' : 'badge-warning'}`}>{rm.status}</span>
                    </div>
                    <h3 className="font-serif" style={{ fontSize: '1.35rem', color: 'var(--navy)', margin: '6px 0 4px' }}>{rm.name}</h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {formatINR(rm.pricePerNight)}/night &bull; {rm.totalRooms} units &bull; Max {rm.maxOccupancy} guests
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <button onClick={() => startEditRoom(rm)} className="btn btn-outline btn-sm"><Edit3 size={13} /> Edit</button>
                      <button onClick={() => handleDeleteRoom(rm._id)} className="btn btn-danger btn-sm"><Trash2 size={13} /> Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BOOKING MANAGEMENT TAB */}
        {activeTab === 'bookings' && (
          <div>
            <h1 className="font-serif" style={{ fontSize: '2.2rem', color: 'var(--navy)', marginBottom: 18 }}>Booking Management</h1>
            <div className="card" style={{ padding: 18, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="form-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Search by Booking ID, guest name, or room..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                />
              </div>
              <select className="form-select" style={{ width: 190 }} value={bookingStatusFilter} onChange={(e) => setBookingStatusFilter(e.target.value)}>
                {['All', 'Pending', 'Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled', 'Rejected'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="card" style={{ padding: 18, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                    <th style={{ padding: 10 }}>ID</th>
                    <th style={{ padding: 10 }}>Guest</th>
                    <th style={{ padding: 10 }}>Room</th>
                    <th style={{ padding: 10 }}>Stay</th>
                    <th style={{ padding: 10 }}>Total</th>
                    <th style={{ padding: 10 }}>Status</th>
                    <th style={{ padding: 10 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: 10, fontWeight: 700 }}>{b.bookingId}</td>
                      <td style={{ padding: 10 }}>
                        <div>{b.guestInfo?.name}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{b.guestInfo?.phone}</div>
                      </td>
                      <td style={{ padding: 10 }}>{b.roomName}</td>
                      <td style={{ padding: 10 }}>{formatDate(b.checkIn)} &rarr; {formatDate(b.checkOut)}</td>
                      <td style={{ padding: 10, fontWeight: 700 }}>{formatINR(b.pricing?.totalAmount)}</td>
                      <td style={{ padding: 10 }}><span className="badge badge-navy">{b.status}</span></td>
                      <td style={{ padding: 10 }}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {b.status === 'Pending' && (
                            <>
                              <button onClick={() => handleBookingStatus(b._id, 'Confirmed')} className="btn btn-sm" style={{ background: '#dcfce7', color: '#166534' }} title="Approve"><CheckCircle2 size={14} /></button>
                              <button onClick={() => handleBookingStatus(b._id, 'Rejected')} className="btn btn-danger btn-sm" title="Reject"><XCircle size={14} /></button>
                            </>
                          )}
                          {b.status === 'Confirmed' && (
                            <button onClick={() => handleBookingStatus(b._id, 'Checked-In')} className="btn btn-primary btn-sm"><LogIn size={13} /> Check-In</button>
                          )}
                          {b.status === 'Checked-In' && (
                            <button onClick={() => handleBookingStatus(b._id, 'Checked-Out')} className="btn btn-gold btn-sm"><LogOutIcon size={13} /> Check-Out</button>
                          )}
                          {['Pending', 'Confirmed'].includes(b.status) && (
                            <button onClick={() => handleBookingStatus(b._id, 'Cancelled')} className="btn btn-danger btn-sm">Cancel</button>
                          )}
                          <button onClick={() => setReceiptBooking(b)} className="btn btn-outline btn-sm" title="Invoice"><Printer size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CUSTOMERS TAB */}
        {activeTab === 'customers' && (
          <div>
            <h1 className="font-serif" style={{ fontSize: '2.2rem', color: 'var(--navy)', marginBottom: 18 }}>Customer Directory</h1>
            <div className="grid-2">
              <div className="card" style={{ padding: 18 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                      <th style={{ padding: 10 }}>Name</th>
                      <th style={{ padding: 10 }}>City</th>
                      <th style={{ padding: 10 }}>Bookings</th>
                      <th style={{ padding: 10 }}>Spent</th>
                      <th style={{ padding: 10 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c._id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: 10 }}>
                          <strong>{c.name}</strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{c.email}</div>
                        </td>
                        <td style={{ padding: 10 }}>{c.city || '—'}</td>
                        <td style={{ padding: 10 }}>{c.bookingCount}</td>
                        <td style={{ padding: 10, fontWeight: 600 }}>{formatINR(c.totalSpent)}</td>
                        <td style={{ padding: 10 }}>
                          <button onClick={() => setSelectedCustomer(c)} className="btn btn-outline btn-sm">History</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="card" style={{ padding: 22 }}>
                {selectedCustomer ? (
                  <div>
                    <h3 className="font-serif" style={{ fontSize: '1.5rem', color: 'var(--navy)', marginBottom: 4 }}>{selectedCustomer.name}</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                      {selectedCustomer.email} &bull; {selectedCustomer.phone} &bull; {selectedCustomer.loyaltyTier} Tier
                    </p>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 10 }}>Booking History ({selectedCustomer.bookings?.length || 0})</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {(selectedCustomer.bookings || []).map((b) => (
                        <div key={b._id} style={{ padding: 12, background: 'var(--ivory)', borderRadius: 10, border: '1px solid var(--border)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                            <span>{b.bookingId} — {b.roomName}</span>
                            <span>{formatINR(b.pricing?.totalAmount)}</span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {formatDate(b.checkIn)} &rarr; {formatDate(b.checkOut)} &bull; {b.status}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ color: 'var(--text-muted)', padding: 24, textAlign: 'center' }}>
                    Select a customer on the left to inspect their booking history.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PAYMENTS TAB */}
        {activeTab === 'payments' && (
          <div>
            <h1 className="font-serif" style={{ fontSize: '2.2rem', color: 'var(--navy)', marginBottom: 18 }}>Payments &amp; Invoices</h1>
            <div className="card" style={{ padding: 18, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                    <th style={{ padding: 10 }}>Invoice #</th>
                    <th style={{ padding: 10 }}>Booking ID</th>
                    <th style={{ padding: 10 }}>Customer</th>
                    <th style={{ padding: 10 }}>Method / Mode</th>
                    <th style={{ padding: 10 }}>Amount</th>
                    <th style={{ padding: 10 }}>Status</th>
                    <th style={{ padding: 10 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: 10, fontWeight: 700 }}>{p.invoiceNumber}</td>
                      <td style={{ padding: 10 }}>{p.bookingId}</td>
                      <td style={{ padding: 10 }}>{p.customerName}</td>
                      <td style={{ padding: 10 }}>{p.method} ({p.mode})</td>
                      <td style={{ padding: 10, fontWeight: 700 }}>{formatINR(p.amount)}</td>
                      <td style={{ padding: 10 }}>
                        <span className={`badge ${p.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{p.status}</span>
                      </td>
                      <td style={{ padding: 10 }}>
                        {p.status === 'Pending' && (
                          <button onClick={() => handleMarkPaymentPaid(p._id)} className="btn btn-gold btn-sm">Mark Paid</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* WEBSITE & CONTENT TAB */}
        {activeTab === 'website' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h1 className="font-serif" style={{ fontSize: '2.2rem', color: 'var(--navy)' }}>Website &amp; Content Management</h1>

            {config && (
              <form onSubmit={handleSaveConfig} className="card" style={{ padding: 24 }}>
                <h3 className="font-serif" style={{ fontSize: '1.5rem', marginBottom: 14 }}>Hotel Information &amp; Booking Rules</h3>
                <div className="grid-2" style={{ gap: 14 }}>
                  <div className="form-group"><label className="form-label">Hotel Name</label><input className="form-input" value={config.hotelName} onChange={(e) => setConfig({ ...config, hotelName: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={config.phone} onChange={(e) => setConfig({ ...config, phone: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={config.email} onChange={(e) => setConfig({ ...config, email: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Address</label><input className="form-input" value={config.address} onChange={(e) => setConfig({ ...config, address: e.target.value })} /></div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(config.manualApprovalRequired)}
                      onChange={(e) => setConfig({ ...config, manualApprovalRequired: e.target.checked })}
                    />
                    Require Manual Admin Approval for New Bookings
                  </label>
                </div>
                <button type="submit" className="btn btn-primary" style={{ marginTop: 14 }}>Save Hotel Settings</button>
              </form>
            )}

            <div className="grid-2">
              {/* Offers Manager */}
              <div className="card" style={{ padding: 22 }}>
                <h3 className="font-serif" style={{ fontSize: '1.45rem', marginBottom: 12 }}>Special Offers &amp; Promo Codes</h3>
                <form onSubmit={handleAddOffer} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                  <input className="form-input" placeholder="Offer Title" value={newOffer.title} onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })} required />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="form-input" placeholder="CODE (e.g. FEST20)" value={newOffer.code} onChange={(e) => setNewOffer({ ...newOffer, code: e.target.value.toUpperCase() })} required />
                    <input type="number" className="form-input" placeholder="%" value={newOffer.discountPercent} onChange={(e) => setNewOffer({ ...newOffer, discountPercent: Number(e.target.value) })} required />
                  </div>
                  <input className="form-input" placeholder="Description" value={newOffer.description} onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })} required />
                  <button type="submit" className="btn btn-gold btn-sm"><Plus size={14} /> Add Offer</button>
                </form>
                {offers.map((o) => (
                  <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderTop: '1px solid var(--border)' }}>
                    <span><strong>{o.code}</strong> ({o.discountPercent}% off) — {o.title}</span>
                    <button onClick={() => handleDeleteOffer(o._id)} className="btn btn-danger btn-sm"><Trash2 size={13} /></button>
                  </div>
                ))}
              </div>

              {/* Gallery Manager */}
              <div className="card" style={{ padding: 22 }}>
                <h3 className="font-serif" style={{ fontSize: '1.45rem', marginBottom: 12 }}>Gallery Manager</h3>
                <form onSubmit={handleAddGallery} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                  <input className="form-input" placeholder="Image Title" value={newGallery.title} onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })} required />
                  <select className="form-select" value={newGallery.category} onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}>
                    {['Exterior', 'Lobby', 'Rooms', 'Dining', 'Pool', 'Events', 'Facilities'].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input className="form-input" placeholder="Image URL" value={newGallery.imageUrl} onChange={(e) => setNewGallery({ ...newGallery, imageUrl: e.target.value })} required />
                  <button type="submit" className="btn btn-gold btn-sm"><Plus size={14} /> Add Photo</button>
                </form>
                <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                  {gallery.map((g) => (
                    <div key={g._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderTop: '1px solid var(--border)', fontSize: '0.86rem' }}>
                      <span>{g.title} ({g.category})</span>
                      <button onClick={() => handleDeleteGallery(g._id)} className="btn btn-danger btn-sm"><Trash2 size={12} /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Guest Inquiries */}
            <div className="card" style={{ padding: 22 }}>
              <h3 className="font-serif" style={{ fontSize: '1.45rem', marginBottom: 12 }}>Contact Form Inquiries ({inquiries.length})</h3>
              {inquiries.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No inquiries submitted yet.</p>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '1px solid var(--border)', gap: 12 }}>
                    <div>
                      <strong>{inq.subject}</strong> — {inq.name} ({inq.email})
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{inq.message}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className={`badge ${inq.status === 'Resolved' ? 'badge-success' : 'badge-warning'}`}>{inq.status}</span>
                      {inq.status !== 'Resolved' && (
                        <button onClick={() => handleResolveInquiry(inq._id)} className="btn btn-primary btn-sm">Resolve</button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {receiptBooking && <ReceiptModal booking={receiptBooking} onClose={() => setReceiptBooking(null)} />}

      <style>{`
        @media (max-width: 900px) {
          .admin-shell { flex-direction: column; }
          .admin-sidebar { width: 100% !important; flex-direction: row !important; overflow-x: auto; padding: 12px !important; }
        }
      `}</style>
    </div>
  );
}
