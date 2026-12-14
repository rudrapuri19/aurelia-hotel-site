import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          maxWidth: 380,
        }}
      >
        {toasts.map((t) => {
          const bg = t.type === 'error' ? '#991b1b' : t.type === 'info' ? '#1c2541' : '#0b132b';
          const border = t.type === 'error' ? '#ef4444' : '#c8a45d';
          return (
            <div
              key={t.id}
              style={{
                background: bg,
                color: '#fff',
                borderLeft: `4px solid ${border}`,
                padding: '13px 16px',
                borderRadius: 10,
                boxShadow: '0 12px 30px rgba(0,0,0,0.22)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: '0.9rem',
              }}
            >
              {t.type === 'error' ? (
                <AlertCircle size={18} color="#fca5a5" />
              ) : t.type === 'info' ? (
                <Info size={18} color="#e2c78d" />
              ) : (
                <CheckCircle2 size={18} color="#86efac" />
              )}
              <span style={{ flex: 1 }}>{t.message}</span>
              <button
                onClick={() => removeToast(t.id)}
                style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
