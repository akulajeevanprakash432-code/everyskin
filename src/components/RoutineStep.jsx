import React, { useState } from 'react';

export default function RoutineStep({ step }) {
  const [mode, setMode] = useState('store'); // 'store' | 'home'

  return (
    <div style={{ padding: '1rem', background: 'var(--card-muted)', borderRadius: 14, marginBottom: '0.75rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent)', background: 'rgba(47,110,98,0.12)', padding: '0.2rem 0.5rem', borderRadius: 20 }}>
            {step.step < 10 ? `0${step.step}` : step.step}
          </span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem' }}>
            {step.name}
          </span>
        </div>
        <div className="toggle-pill">
          <button
            className={mode === 'store' ? 'active' : ''}
            onClick={() => setMode('store')}
          >
            Store
          </button>
          <button
            className={mode === 'home' ? 'active' : ''}
            onClick={() => setMode('home')}
          >
            At home
          </button>
        </div>
      </div>
      <p style={{ fontSize: '0.85rem', lineHeight: 1.5, color: '#3A342F' }}>
        {mode === 'store' ? step.storeBought : step.atHome}
      </p>
    </div>
  );
}
