import React from 'react';
import { History, AlertCircle } from 'lucide-react';

export default function HomeScreen({ lastScan, onOpenCamera, onOpenHistory, error }) {
  const daysSince = lastScan
    ? Math.floor((Date.now() - new Date(lastScan.date).getTime()) / 86400000)
    : null;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100dvh',
      padding: '2rem',
      gap: '2rem',
      position: 'relative'
    }}>
      {/* History icon — top right */}
      <button
        onClick={onOpenHistory}
        style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', color: 'var(--text-muted)' }}
        aria-label="View scan history"
      >
        <History size={24} />
      </button>

      {/* App name */}
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-light)', marginBottom: '0.25rem' }}>
          EverySkin
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Your skin, your way.
        </p>
      </div>

      {/* Spectrum gradient under name */}
      <div className="spectrum-divider" style={{ width: 120, margin: '0 auto' }} />

      {/* THE camera button */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onOpenCamera}
          className="breathe"
          aria-label="Check your skin"
          style={{
            width: 92,
            height: 92,
            borderRadius: '50%',
            background: 'var(--accent)',
            border: '2px solid #F3D9BE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 32px rgba(47,110,98,0.45)',
            color: 'var(--text-light)',
            flexShrink: 0,
          }}
        >
          {/* Camera icon SVG — minimal outline style */}
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
        </button>
        <p style={{ fontFamily: 'var(--font-display)', color: 'var(--text-light)', fontWeight: 500, letterSpacing: '0.01em' }}>
          Check your skin
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
          background: '#2A1A1A', borderRadius: 12, padding: '1rem 1.25rem',
          maxWidth: 340, width: '100%'
        }}>
          <AlertCircle size={18} color="#E8604C" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <p style={{ color: '#E8604C', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>
              Something went wrong
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', lineHeight: 1.5 }}>
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Last scan card */}
      <div className="card" style={{ width: '100%', maxWidth: 340 }}>
        {lastScan ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <img
              src={lastScan.imageUrl}
              alt="Last scan"
              style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem' }}>
                Last scan
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                {daysSince === 0 ? 'Today' : `${daysSince} day${daysSince !== 1 ? 's' : ''} ago`}
                {' · '}
                <span className="mono" style={{ fontSize: '0.8rem' }}>{lastScan.overallScore}/100</span>
              </p>
            </div>
            <span style={{ fontFamily: 'var(--font-data)', fontSize: '1.4rem', fontWeight: 500, color: 'var(--accent)' }}>
              {lastScan.overallScore}
            </span>
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center' }}>
            Your first scan will show up here
          </p>
        )}
      </div>
    </div>
  );
}
