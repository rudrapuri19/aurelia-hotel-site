const nodemailer = require('nodemailer');

async function sendBookingConfirmationEmail({ to, booking }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

  const subject = `Booking Confirmation ${booking.bookingId} — The Aurelia Grandeur`;
  const textBody = [
    `Dear ${booking.guestInfo.name},`,
    '',
    `Thank you for choosing The Aurelia Grandeur. Your reservation is ${booking.status}.`,
    `Booking ID: ${booking.bookingId}`,
    `Room: ${booking.roomName} (${booking.roomCategory})`,
    `Check-in: ${new Date(booking.checkIn).toDateString()} (from 2:00 PM)`,
    `Check-out: ${new Date(booking.checkOut).toDateString()} (until 11:00 AM)`,
    `Guests: ${booking.guests} | Rooms: ${booking.roomsBooked} | Nights: ${booking.nights}`,
    `Total Payable: INR ${booking.pricing.totalAmount.toLocaleString('en-IN')}`,
    `Payment Status: ${booking.paymentStatus}`,
    '',
    'We look forward to welcoming you.',
    'Warm regards,',
    'Concierge & Reservations, The Aurelia Grandeur, Gujarat',
  ].join('\n');

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.log(`[Email Sandbox] Simulated confirmation email to ${to} | Subject: "${subject}"`);
    return { sent: false, mode: 'sandbox', preview: textBody };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    await transporter.sendMail({
      from: SMTP_FROM || '"The Aurelia Grandeur" <reservations@aureliagrandeur.com>',
      to,
      subject,
      text: textBody,
    });

    return { sent: true, mode: 'smtp' };
  } catch (err) {
    console.error('SMTP email failed:', err.message);
    return { sent: false, mode: 'error', error: err.message };
  }
}

module.exports = { sendBookingConfirmationEmail };
