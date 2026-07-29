import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const METRIC_KEYS = ['hydration', 'oilBalance', 'toneEvenness', 'texture', 'redness'];

function DeltaIcon({ delta }) {
  if (delta > 2)  return <TrendingUp  size={14} color="#2F6E62" />;
  if (delta < -2) return <TrendingDown size={14} color="#E8604C" />;
  return <Minus size={14} color="var(--text-muted)" />;
}

export default function MetricCard({ metricKey, metric, lastScore }) {
  const delta = lastScore != null ? metric.score - lastScore : null;

  return (
    <div style={{ marginBottom: '0.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.92rem' }}>
          {metric.label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {delta !== null && <DeltaIcon delta={delta} />}
          <span className="mono" style={{ fontSize: '0.9rem', color: 'var(--accent)' }}>
            {metric.score}
          </span>
        </div>
      </div>
      <div className="metric-bar-track">
        <div className="metric-bar-fill" style={{ width: `${metric.score}%` }} />
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', lineHeight: 1.4 }}>
        {metric.note}
      </p>
    </div>
  );
}
