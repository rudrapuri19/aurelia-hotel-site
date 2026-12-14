import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function AvailabilityCalendar({ bookedRanges = [], totalRooms = 1, onSelectDate }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDayStatus = (dayNum) => {
    const d = new Date(year, month, dayNum);
    d.setHours(0, 0, 0, 0);
    if (d < today) return 'past';

    let bookedCount = 0;
    for (const r of bookedRanges) {
      const start = new Date(r.checkIn);
      const end = new Date(r.checkOut);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      if (d >= start && d < end) {
        bookedCount += r.roomsBooked || 1;
      }
    }
    if (bookedCount >= totalRooms) return 'soldout';
    if (bookedCount > 0) return 'limited';
    return 'available';
  };

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  const monthLabel = currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <button type="button" onClick={prevMonth} className="btn btn-sm" style={{ padding: 6, background: 'var(--beige)' }}>
          <ChevronLeft size={16} />
        </button>
        <strong style={{ color: 'var(--navy)', fontSize: '0.98rem' }}>{monthLabel}</strong>
        <button type="button" onClick={nextMonth} className="btn btn-sm" style={{ padding: 6, background: 'var(--beige)' }}>
          <ChevronRight size={16} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
        {weekdays.map((w) => <div key={w}>{w}</div>)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
          <div key={`empty-${idx}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const status = getDayStatus(day);
          const dateISO = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

          const styles = {
            past: { bg: '#f3f4f6', color: '#9ca3af', cursor: 'default' },
            available: { bg: '#ecfdf5', color: '#166534', cursor: 'pointer' },
            limited: { bg: '#fef3c7', color: '#92400e', cursor: 'pointer' },
            soldout: { bg: '#fee2e2', color: '#991b1b', cursor: 'not-allowed' },
          }[status];

          return (
            <button
              key={day}
              type="button"
              disabled={status === 'past' || status === 'soldout'}
              onClick={() => onSelectDate && onSelectDate(dateISO)}
              style={{
                padding: '7px 0',
                borderRadius: 6,
                border: 'none',
                background: styles.bg,
                color: styles.color,
                fontWeight: 600,
                fontSize: '0.8rem',
                cursor: styles.cursor,
              }}
              title={status === 'soldout' ? 'Sold Out' : status === 'limited' ? 'Limited Rooms Left' : 'Available'}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 14, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#ecfdf5', border: '1px solid #86efac' }} /> Available
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#fef3c7', border: '1px solid #fcd34d' }} /> Limited
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#fee2e2', border: '1px solid #fca5a5' }} /> Sold Out
        </span>
      </div>
    </div>
  );
}
