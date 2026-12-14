import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Calendar,
  CreditCard,
  Smartphone,
  Building2,
  Wallet,
  CheckCircle2,
  Tag,
  ShieldAlert,
  Printer,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { apiFetch, formatINR, formatDate, getTodayISO, getTomorrowISO } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ReceiptModal from '../components/ReceiptModal';

const ADD_ONS = [
  { id: 'airport', name: 'Chauffeur Airport Pickup (Sedan)', price: 1800 },
  { id: 'spa', name: 'Prana Couples Abhyanga Spa Ritual', price: 4500 },
  { id: 'thali', name: 'Saffron & Stone Royal Dinner for Two', price: 2400 },
];

export default function Booking() {
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(searchParams.get('roomId') || '');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || getTodayISO());
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || getTomorrowISO(2));
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 2);
  const [roomsBooked, setRoomsBooked] = useState(Number(searchParams.get('rooms')) || 1);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');

  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');
  const [quoteLoading, setQuoteLoading] = useState(false);

  const [guestInfo, setGuestInfo] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    specialRequests: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('Razorpay Card');
  const [step, setStep] = useState(1); // 1: Stay & Details, 2: Sandbox Payment, 3: Confirmed
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
    apiFetch('/rooms?availableOnly=true').then((res) => {
      const list = res.rooms || [];
      setRooms(list);
      if (!selectedRoomId && list.length > 0) {
        setSelectedRoomId(list[0]._id);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setGuestInfo((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!selectedRoomId || !checkIn || !checkOut) return;
    setQuoteLoading(true);
    setQuoteError('');
    apiFetch('/bookings/quote', {
      method: 'POST',
      body: JSON.stringify({
        roomId: selectedRoomId,
        checkIn,
        checkOut,
        roomsBooked,
        addOns: selectedAddOns,
        couponCode: appliedCoupon,
      }),
    })
      .then((res) => setQuote(res))
      .catch((err) => {
        setQuote(null);
        setQuoteError(err.message);
      })
      .finally(() => setQuoteLoading(false));
  }, [selectedRoomId, checkIn, checkOut, roomsBooked, selectedAddOns, appliedCoupon]);

  const toggleAddOn = (addon) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addon.id) ? prev.filter((a) => a.id !== addon.id) : [...prev, addon]
    );
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const res = await apiFetch('/offers/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput.trim(), nights: quote?.nights || 1 }),
      });
      setAppliedCoupon(res.offer.code);
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to complete your reservation.', 'info');
      return;
    }
    if (quoteError || !quote) {
      showToast(quoteError || 'Please select valid dates and room.', 'error');
      return;
    }
    if (!guestInfo.name || !guestInfo.email || !guestInfo.phone) {
      showToast('Please fill in guest name, email, and phone.', 'error');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmAndPay = async () => {
    setSubmitting(true);
    try {
      // 1. Create Booking
      const bookingRes = await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          roomId: selectedRoomId,
          checkIn,
          checkOut,
          guests,
          roomsBooked,
          guestInfo,
          addOns: selectedAddOns,
          couponCode: appliedCoupon,
          paymentMethod,
        }),
      });

      const createdBooking = bookingRes.booking;

      // 2. Create Razorpay Sandbox/Live Order
      const orderRes = await apiFetch('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({
          bookingId: createdBooking._id,
          method: paymentMethod,
        }),
      });

      // 3. Verify Payment (Sandbox Test Flow or Pay at Hotel)
      const verifyRes = await apiFetch('/payments/verify', {
        method: 'POST',
        body: JSON.stringify({
          paymentRecordId: orderRes.paymentRecordId,
          razorpay_order_id: orderRes.order.id,
          razorpay_payment_id: paymentMethod === 'Pay at Hotel' ? '' : `pay_sandbox_${Date.now()}`,
          method: paymentMethod,
        }),
      });

      setConfirmedBooking(verifyRes.booking || createdBooking);
      setStep(3);
      showToast(`Reservation ${createdBooking.bookingId} confirmed!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedRoom = rooms.find((r) => r._id === selectedRoomId);

  return (
    <div className="container section-sm">
      <div style={{ marginBottom: 28 }}>
        <span className="section-kicker">Direct Reservation</span>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', color: 'var(--navy)' }}>
          {step === 3 ? 'Reservation Confirmed' : 'Book Your Stay'}
        </h1>
      </div>

      {/* Step Indicator */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
        {[
          { num: 1, label: '1. Room, Dates & Guest Info' },
          { num: 2, label: '2. Payment & Verification' },
          { num: 3, label: '3. Confirmation & Receipt' },
        ].map((s) => (
          <div
            key={s.num}
            style={{
              padding: '10px 18px',
              borderRadius: 999,
              fontSize: '0.85rem',
              fontWeight: 600,
              background: step === s.num ? 'var(--navy)' : step > s.num ? '#dcfce7' : 'var(--beige)',
              color: step === s.num ? '#e2c78d' : step > s.num ? '#166534' : 'var(--text-muted)',
            }}
          >
            {s.label}
          </div>
        ))}
      </div>

      {step === 3 && confirmedBooking ? (
        <div className="card" style={{ padding: 36, maxWidth: 740, margin: '0 auto', textAlign: 'center', borderTop: '5px solid #15803d' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#dcfce7', display: 'grid', placeItems: 'center', margin: '0 auto 18px' }}>
            <CheckCircle2 size={36} color="#15803d" />
          </div>
          <h2 className="font-serif" style={{ fontSize: '2.2rem', color: 'var(--navy)', marginBottom: 8 }}>
            Thank You, {confirmedBooking.guestInfo?.name}!
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
            Your reservation at The Aurelia Grandeur is <strong>{confirmedBooking.status}</strong>. A confirmation summary has been logged for {confirmedBooking.guestInfo?.email}.
          </p>

          <div style={{ background: 'var(--ivory)', border: '1px solid var(--border)', borderRadius: 14, padding: 22, textAlign: 'left', marginBottom: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
              <div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Booking ID</div><strong style={{ fontSize: '1.1rem', color: 'var(--navy)' }}>{confirmedBooking.bookingId}</strong></div>
              <div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Room</div><strong>{confirmedBooking.roomName}</strong></div>
              <div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Check-in</div><strong>{formatDate(confirmedBooking.checkIn)}</strong></div>
              <div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Check-out</div><strong>{formatDate(confirmedBooking.checkOut)}</strong></div>
              <div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Payment Status</div><strong>{confirmedBooking.paymentStatus} ({confirmedBooking.paymentMethod})</strong></div>
              <div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Amount</div><strong style={{ color: 'var(--navy)' }}>{formatINR(confirmedBooking.pricing?.totalAmount)}</strong></div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setShowReceipt(true)} className="btn btn-gold">
              <Printer size={16} /> View / Print Receipt
            </button>
            <Link to="/dashboard" className="btn btn-primary">
              Go to My Dashboard <ArrowRight size={16} />
            </Link>
          </div>
          {showReceipt && <ReceiptModal booking={confirmedBooking} onClose={() => setShowReceipt(false)} />}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 32, alignItems: 'start' }} className="booking-grid">
          {/* Left Column */}
          <div>
            {!isAuthenticated && (
              <div className="card" style={{ padding: 18, marginBottom: 20, background: '#fef3c7', borderColor: '#fcd34d', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <span style={{ fontSize: '0.92rem', fontWeight: 600, color: '#92400e' }}>
                  Please sign in or create an account to confirm your reservation and access receipts.
                </span>
                <Link to="/login?redirect=/book" className="btn btn-primary btn-sm">Sign In / Register</Link>
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleProceedToPayment} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div className="card" style={{ padding: 24 }}>
                  <h3 className="font-serif" style={{ fontSize: '1.5rem', color: 'var(--navy)', marginBottom: 16 }}>
                    <Calendar size={18} style={{ display: 'inline', marginRight: 8 }} /> Stay &amp; Room Selection
                  </h3>

                  <div className="grid-2" style={{ gap: 16 }}>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Select Room / Suite</label>
                      <select className="form-select" value={selectedRoomId} onChange={(e) => setSelectedRoomId(e.target.value)}>
                        {rooms.map((r) => (
                          <option key={r._id} value={r._id}>
                            {r.name} ({r.category}) — {formatINR(r.pricePerNight)}/night (Max {r.maxOccupancy} guests)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Check-in Date</label>
                      <input type="date" className="form-input" min={getTodayISO()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Check-out Date</label>
                      <input type="date" className="form-input" min={checkIn} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Number of Guests</label>
                      <select className="form-select" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                        {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                          <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Number of Rooms</label>
                      <select className="form-select" value={roomsBooked} onChange={(e) => setRoomsBooked(Number(e.target.value))}>
                        {[1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>{n} {n === 1 ? 'Room' : 'Rooms'}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="card" style={{ padding: 24 }}>
                  <h3 className="font-serif" style={{ fontSize: '1.5rem', color: 'var(--navy)', marginBottom: 14 }}>
                    Curated Add-On Experiences (Optional)
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {ADD_ONS.map((addon) => {
                      const checked = selectedAddOns.some((a) => a.id === addon.id);
                      return (
                        <label
                          key={addon.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 14px',
                            border: `1.5px solid ${checked ? '#c8a45d' : 'var(--border)'}`,
                            borderRadius: 10,
                            cursor: 'pointer',
                            background: checked ? 'rgba(200,164,93,0.08)' : '#fff',
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 500 }}>
                            <input type="checkbox" checked={checked} onChange={() => toggleAddOn(addon)} />
                            {addon.name}
                          </span>
                          <strong style={{ color: 'var(--navy)' }}>{formatINR(addon.price)}</strong>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="card" style={{ padding: 24 }}>
                  <h3 className="font-serif" style={{ fontSize: '1.5rem', color: 'var(--navy)', marginBottom: 16 }}>
                    Guest &amp; Contact Information
                  </h3>
                  <div className="grid-2" style={{ gap: 16 }}>
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-input" value={guestInfo.name} onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input type="email" className="form-input" value={guestInfo.email} onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input className="form-input" placeholder="+91 98..." value={guestInfo.phone} onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Special Requests</label>
                      <input className="form-input" placeholder="Early check-in, high floor, etc." value={guestInfo.specialRequests} onChange={(e) => setGuestInfo({ ...guestInfo, specialRequests: e.target.value })} />
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn btn-gold" style={{ padding: '15px 24px', fontSize: '1rem' }} disabled={Boolean(quoteError) || !quote}>
                  Continue to Payment <ArrowRight size={17} />
                </button>
              </form>
            )}

            {step === 2 && (
              <div className="card" style={{ padding: 26 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 className="font-serif" style={{ fontSize: '1.6rem', color: 'var(--navy)' }}>
                    <Lock size={18} style={{ display: 'inline', marginRight: 8 }} /> Razorpay Payment Gateway
                  </h3>
                  <span className="badge badge-warning">
                    <ShieldAlert size={13} /> Sandbox Test Mode
                  </span>
                </div>

                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '12px 14px', borderRadius: 10, fontSize: '0.86rem', color: '#92400e', marginBottom: 20 }}>
                  <strong>Test / Sandbox Mode Active:</strong> Razorpay live API keys are not configured in this environment. Selecting any online method executes a simulated Razorpay sandbox checkout—no real money is charged.
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 24 }}>
                  {[
                    { id: 'Razorpay Card', label: 'Credit / Debit Card', icon: CreditCard },
                    { id: 'UPI', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
                    { id: 'NetBanking', label: 'NetBanking', icon: Building2 },
                    { id: 'Pay at Hotel', label: 'Pay at Hotel', icon: Wallet },
                  ].map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      style={{
                        padding: 14,
                        borderRadius: 10,
                        border: `2px solid ${paymentMethod === m.id ? '#c8a45d' : 'var(--border)'}`,
                        background: paymentMethod === m.id ? 'rgba(200,164,93,0.1)' : '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontWeight: 600,
                        color: 'var(--navy)',
                      }}
                    >
                      <m.icon size={18} color="#a6833c" /> {m.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button type="button" onClick={() => setStep(1)} className="btn btn-outline">
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmAndPay}
                    disabled={submitting}
                    className="btn btn-gold"
                    style={{ flex: 1, padding: '14px 20px' }}
                  >
                    {submitting
                      ? 'Processing Reservation...'
                      : paymentMethod === 'Pay at Hotel'
                      ? `Confirm Reservation (${formatINR(quote?.pricing?.totalAmount)} Due at Check-in)`
                      : `Simulate Sandbox Payment (${formatINR(quote?.pricing?.totalAmount)})`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Booking Summary */}
          <div className="card" style={{ padding: 24, position: 'sticky', top: 96, borderTop: '4px solid #0b132b' }}>
            <h3 className="font-serif" style={{ fontSize: '1.5rem', color: 'var(--navy)', marginBottom: 14 }}>Booking Summary</h3>

            {selectedRoom && (
              <div style={{ display: 'flex', gap: 12, marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
                <img src={selectedRoom.images?.[0]} alt="" style={{ width: 84, height: 68, borderRadius: 8, objectFit: 'cover' }} />
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{selectedRoom.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{selectedRoom.category}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--gold-dark)', fontWeight: 600 }}>
                    {formatINR(selectedRoom.pricePerNight)} / night
                  </div>
                </div>
              </div>
            )}

            {/* Coupon Input */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input
                className="form-input"
                placeholder="Promo code (e.g. AURELIA15)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                style={{ fontSize: '0.86rem' }}
              />
              <button type="button" onClick={handleApplyCoupon} className="btn btn-primary btn-sm">
                <Tag size={14} /> Apply
              </button>
            </div>

            {quoteError ? (
              <div style={{ padding: 12, background: '#fee2e2', color: '#991b1b', borderRadius: 8, fontSize: '0.88rem', fontWeight: 600 }}>
                {quoteError}
              </div>
            ) : quoteLoading || !quote ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Calculating tariff &amp; taxes...</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{quote.nights} Night(s) &times; {roomsBooked} Room(s)</span>
                  <strong>{formatINR(quote.pricing.roomCharges)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>GST ({quote.pricing.gstRatePercent}%)</span>
                  <span>{formatINR(quote.pricing.taxes)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Service Charge (5%)</span>
                  <span>{formatINR(quote.pricing.serviceCharge)}</span>
                </div>
                {quote.pricing.addOnsTotal > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Add-On Experiences</span>
                    <span>{formatINR(quote.pricing.addOnsTotal)}</span>
                  </div>
                )}
                {quote.pricing.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d', fontWeight: 600 }}>
                    <span>Discount ({quote.pricing.couponCode})</span>
                    <span>-{formatINR(quote.pricing.discount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid var(--border)', paddingTop: 12, marginTop: 4, fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)' }}>
                  <span>Total Payable</span>
                  <span>{formatINR(quote.pricing.totalAmount)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .booking-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
