import React, { useState } from 'react';
import { ArrowLeft, History } from 'lucide-react';
import SpectrumRing from './SpectrumRing.jsx';
import MetricCard from './MetricCard.jsx';
import RoutineStep from './RoutineStep.jsx';
import ChatBot from './ChatBot.jsx';

const METRIC_KEYS = ['hydration', 'oilBalance', 'toneEvenness', 'texture', 'redness'];

export default function ResultsScreen({ result, lastScan, onBack, onHistory }) {
  const [routineTab, setRoutineTab] = useState('morning');

  const lastMetrics = lastScan?.metrics || null;

  return (
    <div style={{ padding: '1.5rem', paddingBottom: '6rem' }} className="fade-up">

      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button onClick={onBack} style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'var(--font-display)', fontSize: '0.9rem' }}>
          <ArrowLeft size={18} /> Home
        </button>
        <button onClick={onHistory} style={{ color: 'var(--text-muted)' }} aria-label="History">
          <History size={20} />
        </button>
      </div>

      {/* ── Hero Ring ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
        <SpectrumRing size={180} thickness={10}>
          <div style={{ textAlign: 'center' }}>
            <span className="mono" style={{ fontSize: '2.8rem', fontWeight: 500, color: 'var(--text-light)', lineHeight: 1 }}>
              {result.overallScore}
            </span>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', marginTop: '0.2rem' }}>
              Overall score
            </p>
          </div>
        </SpectrumRing>
      </div>

      {/* ── Doctor's Note ── */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.8rem', color: 'var(--accent)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Doctor's note
        </p>
        <p style={{ lineHeight: 1.6, fontSize: '0.95rem', color: 'var(--text-dark)' }}>
          {result.doctorNote}
        </p>
      </div>

      <div className="spectrum-divider" />

      {/* ── 5 Metric Cards ── */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '1.25rem', fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
          Skin metrics
        </h2>
        {METRIC_KEYS.map(key => (
          <MetricCard
            key={key}
            metricKey={key}
            metric={result.metrics[key]}
            lastScore={lastMetrics?.[key]?.score ?? null}
          />
        ))}
      </div>

      <div className="spectrum-divider" />

      {/* ── Routine ── */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
            Your routine
          </h2>
          <div className="toggle-pill">
            <button className={routineTab === 'morning' ? 'active' : ''} onClick={() => setRoutineTab('morning')}>
              Morning
            </button>
            <button className={routineTab === 'night' ? 'active' : ''} onClick={() => setRoutineTab('night')}>
              Night
            </button>
          </div>
        </div>
        {(result.routine[routineTab] || []).map((step) => (
          <RoutineStep key={step.step} step={step} />
        ))}
      </div>

      {/* ── Disclaimer ── */}
      <div className="disclaimer">
        <strong>Heads up:</strong> This is skincare guidance, not a medical diagnosis. See a dermatologist for anything unusual, painful, or changing quickly.
      </div>

      {/* ── Chat ── */}
      <ChatBot
        skinContext={{
          overallScore: result.overallScore,
          metrics: result.metrics,
          doctorNote: result.doctorNote
        }}
        suggestions={result.chatSuggestions || []}
      />
    </div>
  );
}
