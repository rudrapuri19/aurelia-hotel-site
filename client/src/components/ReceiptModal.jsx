import React from 'react';
import { X, Printer, Crown } from 'lucide-react';
import { formatINR, formatDate } from '../utils/api';

export default function ReceiptModal({ booking, onClose }) {
  if (!booking) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(11, 19, 43, 0.72)',
        zIndex: 2000,
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 16,
          maxWidth: 680,
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 22px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--ivory)',
          }}
        >
          <strong style={{ color: 'var(--navy)' }}>Booking Receipt &amp; Tax Invoice</strong>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => window.print()} className="btn btn-primary btn-sm">
              <Printer size={15} /> Print / Save PDF
            </button>
            <button onClick={onClose} className="btn btn-sm" style={{ background: '#e5e7eb' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        <div id="printable-receipt" style={{ padding: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #c8a45d', paddingBottom: 18, marginBottom: 22 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Crown size={22} color="#c8a45d" />
                <h2 className="font-serif" style={{ fontSize: '1.7rem', color: '#0b132b' }}>The Aurelia Grandeur</h2>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#5c6475', marginTop: 4 }}>
                Plot 14, Sabarmati Heritage Boulevard, Gandhinagar - Ahmedabad Highway, Gujarat 382010
              </p>
              <p style={{ fontSize: '0.82rem', color: '#5c6475' }}>GSTIN: 24AABCA9021K1Z8 &bull; +91 79 2324 8800</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#836222', fontWeight: 700 }}>Booking Reference</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0b132b' }}>{booking.bookingId}</div>
              <div style={{ fontSize: '0.8rem', color: '#5c6475' }}>Issued: {formatDate(booking.createdAt)}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24, fontSize: '0.9rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#5c6475', marginBottom: 4 }}>Guest Details</div>
              <div><strong>{booking.guestInfo?.name}</strong></div>
              <div>{booking.guestInfo?.email}</div>
              <div>{booking.guestInfo?.phone}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#5c6475', marginBottom: 4 }}>Stay Summary</div>
              <div><strong>{booking.roomName}</strong> ({booking.roomCategory})</div>
              <div>Check-in: {formatDate(booking.checkIn)} (2:00 PM)</div>
              <div>Check-out: {formatDate(booking.checkOut)} (11:00 AM)</div>
              <div>{booking.nights} Night(s) &bull; {booking.roomsBooked} Room(s) &bull; {booking.guests} Guest(s)</div>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', marginBottom: 20 }}>
            <thead>
              <tr style={{ background: '#faf8f5', borderBottom: '1px solid #e5dfd3' }}>
                <th style={{ textAlign: 'left', padding: '10px 12px' }}>Description</th>
                <th style={{ textAlign: 'right', padding: '10px 12px' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f1ede4' }}>
                <td style={{ padding: '10px 12px' }}>
                  Room Tariff ({formatINR(booking.pricing?.roomRate)} &times; {booking.nights} nights &times; {booking.roomsBooked} room)
                </td>
                <td style={{ textAlign: 'right', padding: '10px 12px' }}>{formatINR(booking.pricing?.roomCharges)}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1ede4' }}>
                <td style={{ padding: '10px 12px' }}>GST &amp; Luxury Taxes</td>
                <td style={{ textAlign: 'right', padding: '10px 12px' }}>{formatINR(booking.pricing?.taxes)}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1ede4' }}>
                <td style={{ padding: '10px 12px' }}>Hospitality Service Charge</td>
                <td style={{ textAlign: 'right', padding: '10px 12px' }}>{formatINR(booking.pricing?.serviceCharge)}</td>
              </tr>
              {booking.pricing?.addOnsTotal > 0 && (
                <tr style={{ borderBottom: '1px solid #f1ede4' }}>
                  <td style={{ padding: '10px 12px' }}>Curated Add-on Services</td>
                  <td style={{ textAlign: 'right', padding: '10px 12px' }}>{formatINR(booking.pricing?.addOnsTotal)}</td>
                </tr>
              )}
              {booking.pricing?.discount > 0 && (
                <tr style={{ borderBottom: '1px solid #f1ede4', color: '#15803d' }}>
                  <td style={{ padding: '10px 12px' }}>Promo Discount ({booking.pricing?.couponCode})</td>
                  <td style={{ textAlign: 'right', padding: '10px 12px' }}>-{formatINR(booking.pricing?.discount)}</td>
                </tr>
              )}
              <tr style={{ background: '#0b132b', color: '#fff', fontWeight: 700, fontSize: '1.02rem' }}>
                <td style={{ padding: '12px' }}>Total Payable</td>
                <td style={{ textAlign: 'right', padding: '12px' }}>{formatINR(booking.pricing?.totalAmount)}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#5c6475', borderTop: '1px solid #e5dfd3', paddingTop: 14 }}>
            <span>Booking Status: <strong style={{ color: '#0b132b' }}>{booking.status}</strong></span>
            <span>Payment: <strong style={{ color: '#0b132b' }}>{booking.paymentStatus} ({booking.paymentMethod})</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
