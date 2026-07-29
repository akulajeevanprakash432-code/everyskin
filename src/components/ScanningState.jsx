import React, { useEffect, useState } from 'react';
import SpectrumRing from './SpectrumRing.jsx';

const STATUS_LINES = [
  'Reading hydration…',
  'Checking tone evenness…',
  'Looking at texture…',
  'Analysing oil balance…',
  'Measuring redness…',
  'Calculating your score…',
];

export default function ScanningState({ imageUrl }) {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLineIndex(i => (i + 1) % STATUS_LINES.length);
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100dvh',
      gap: '2rem',
      padding: '2rem'
    }}>
      <SpectrumRing size={220} thickness={10} sweeping>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', opacity: 0.4 }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#26211E' }} />
        )}
      </SpectrumRing>

      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
          Analysing your skin
        </h2>
        <p
          key={lineIndex}
          style={{
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-body)',
            animation: 'fadeUp 0.35s ease forwards'
          }}
        >
          {STATUS_LINES[lineIndex]}
        </p>
      </div>
    </div>
  );
}
