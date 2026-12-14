import React from 'react';
import { ShieldCheck, FileText, RotateCcw } from 'lucide-react';

export default function Policies() {
  return (
    <div className="container section-sm" style={{ maxWidth: 880 }}>
      <span className="section-kicker">Guest Policies</span>
      <h1 className="font-serif" style={{ fontSize: '2.6rem', color: 'var(--navy)', marginBottom: 28 }}>
        Hotel Policies &amp; Legal Information
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <section id="cancellation" className="card" style={{ padding: 28 }}>
          <h2 className="font-serif" style={{ fontSize: '1.6rem', color: 'var(--navy)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <RotateCcw size={20} color="#a6833c" /> Cancellation &amp; Refund Policy
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 10 }}>
            Plans change, and we aim to keep reservations flexible. Guests may cancel eligible bookings directly from their Customer Dashboard.
          </p>
          <ul style={{ paddingLeft: 20, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li><strong>Free Cancellation:</strong> 100% refund for cancellations made at least 48 hours prior to the 2:00 PM check-in date.</li>
            <li><strong>Late Cancellation / No-Show:</strong> Cancellations within 48 hours of arrival are subject to a 1-night room + tax retention fee.</li>
            <li><strong>Refund Timeline:</strong> Approved online refunds are initiated within 24 hours and reflect in 5–7 business days.</li>
          </ul>
        </section>

        <section id="privacy" className="card" style={{ padding: 28 }}>
          <h2 className="font-serif" style={{ fontSize: '1.6rem', color: 'var(--navy)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <ShieldCheck size={20} color="#a6833c" /> Privacy Policy
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 10 }}>
            The Aurelia Grandeur respects your privacy and safeguards personal information collected during reservations, dining bookings, and account registration.
          </p>
          <ul style={{ paddingLeft: 20, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Account passwords are encrypted using industry-standard bcrypt hashing and never stored in plaintext.</li>
            <li>Payment transactions are processed via Razorpay’s PCI-DSS compliant gateway; we never store raw card numbers or CVVs.</li>
            <li>Contact details are used strictly for reservation confirmations, concierge service, and statutory guest registration under Indian hospitality regulations.</li>
          </ul>
        </section>

        <section id="terms" className="card" style={{ padding: 28 }}>
          <h2 className="font-serif" style={{ fontSize: '1.6rem', color: 'var(--navy)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <FileText size={20} color="#a6833c" /> Terms &amp; Conditions
          </h2>
          <ul style={{ paddingLeft: 20, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Valid government-issued photo ID (Passport, Aadhaar, Driving License, or Voter ID) is mandatory for all adult guests at check-in.</li>
            <li>Standard check-in is 2:00 PM and check-out is 11:00 AM.</li>
            <li>All indoor guest suites and dining halls are 100% smoke-free; designated outdoor smoking zones are available.</li>
            <li>Tariffs are subject to applicable Indian GST slabs (12% up to ₹7,500/night; 18% above ₹7,500/night) and a 5% hospitality service charge.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
