import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser, getBrandId, setBrandId, clearSession } from '../store/auth';

const LOGO_MARK = (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <rect width="26" height="26" rx="7" fill="#6366f1"/>
    <path d="M7 13h12M13 7l6 6-6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function TopBar({ onBrandChange }) {
  const navigate  = useNavigate();
  const user      = getUser();
  const brand_id  = getBrandId();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    clearSession();
    navigate('/login');
  }

  return (
    <header style={{
      height: 56,
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: 12,
      flexShrink: 0,
      zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginRight: 8 }}>
        {LOGO_MARK}
        <span style={{
          fontFamily: 'var(--font-heading)',
          fontWeight: 800,
          fontSize: 17,
          letterSpacing: '-0.02em',
          color: 'var(--text)',
        }}>
          Den<span style={{ color: 'var(--accent)' }}>Matrix</span>
        </span>
      </div>

      <div style={{ width: 1, height: 24, background: 'var(--border)', margin: '0 4px' }} />

      {/* Brand selector */}
      <div style={{ position: 'relative' }}>
        <button
          className="btn btn-ghost"
          style={{ padding: '5px 12px', fontSize: 12 }}
          onClick={() => setMenuOpen(o => !o)}
        >
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: 'var(--accent)', display: 'inline-block'
          }}/>
          <span className="truncate" style={{ maxWidth: 160 }}>
            {user?.brand_id ? `Brand: ${brand_id?.slice(0, 8)}…` : 'Select brand'}
          </span>
          <span style={{ fontSize: 10 }}>▾</span>
        </button>

        {menuOpen && (
          <div className="panel fade-in" style={{
            position: 'absolute', top: 36, left: 0,
            minWidth: 220, padding: 6, zIndex: 100,
          }}>
            <div style={{ padding: '6px 10px', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Active Brand
            </div>
            <div style={{
              padding: '8px 10px', borderRadius: 6,
              background: 'var(--accent-dim)', color: 'var(--text)',
              fontSize: 12, cursor: 'default',
            }}>
              <div style={{ fontWeight: 600 }}>{user?.email || '—'}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 2 }}>
                {brand_id || 'No brand_id'}
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{ flex: 1 }} />

      {/* User + logout */}
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        {user?.email}
      </span>
      <button className="btn btn-ghost" style={{ padding: '5px 12px', fontSize: 12 }} onClick={handleLogout}>
        Sign out
      </button>
    </header>
  );
}
