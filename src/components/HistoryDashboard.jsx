import React from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const METRIC_KEYS = ['hydration', 'oilBalance', 'toneEvenness', 'texture', 'redness'];
const SPECTRUM_COLORS = ['#6B3A2A', '#A85C3A', '#D98C4A', '#E8B98C', '#2F6E62'];

export default function HistoryDashboard({ history, onBack }) {
  if (!history || history.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh', padding: '2rem', gap: '1rem' }}>
        <button onClick={onBack} style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'var(--font-display)', alignSelf: 'flex-start' }}>
          <ArrowLeft size={18} /> Back
        </button>
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '4rem' }}>
          No scan history yet. Do your first scan to start tracking!
        </p>
      </div>
    );
  }

  // Build chart data: each scan becomes a data point
  const chartData = [...history].reverse().map((scan, i) => {
    const point = {
      name: i === history.length - 1 ? 'Today' : `Scan ${i + 1}`,
      overall: scan.overallScore
    };
    METRIC_KEYS.forEach(k => {
      point[k] = scan.metrics?.[k]?.score ?? null;
    });
    return point;
  });

  return (
    <div className="history-screen fade-up">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button onClick={onBack} style={{ color: 'var(--text-muted)' }} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>Your history</h1>
      </div>

      <div className="spectrum-divider" />

      {/* Overall score trend */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-dark)', fontSize: '1rem' }}>
          Overall score
        </h3>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9E9189' }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#9E9189' }} width={28} />
            <Tooltip contentStyle={{ background: '#26211E', border: 'none', borderRadius: 8, color: '#F7F1EA', fontFamily: 'IBM Plex Mono' }} />
            <Line type="monotone" dataKey="overall" stroke="#2F6E62" strokeWidth={2.5} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Per-metric trend chart */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-dark)', fontSize: '1rem' }}>
          Metrics over time
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9E9189' }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#9E9189' }} width={28} />
            <Tooltip contentStyle={{ background: '#26211E', border: 'none', borderRadius: 8, color: '#F7F1EA', fontFamily: 'IBM Plex Mono', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Inter' }} />
            {METRIC_KEYS.map((key, i) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={SPECTRUM_COLORS[i]}
                strokeWidth={2}
                dot={{ r: 3 }}
                name={key.replace(/([A-Z])/g, ' $1').toLowerCase()}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Scan list */}
      <div>
        <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-light)', fontSize: '1rem' }}>
          All scans
        </h3>
        {history.map((scan, i) => (
          <div key={scan.id} className="card" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <img src={scan.imageUrl} alt="" style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.1rem' }}>
                {i === 0 ? 'Today' : new Date(scan.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </p>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {scan.doctorNote?.slice(0, 60)}…
              </p>
            </div>
            <span className="mono" style={{ fontSize: '1.2rem', color: 'var(--accent)', fontWeight: 500 }}>
              {scan.overallScore}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
