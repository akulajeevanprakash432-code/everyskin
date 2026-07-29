import React from 'react';

/**
 * SpectrumRing — The signature visual element.
 * size: outer diameter in px
 * thickness: ring border width in px
 * sweeping: true = spinning loading animation
 * children: content centered inside the ring
 */
export default function SpectrumRing({ size = 200, thickness = 8, sweeping = false, children }) {
  const innerSize = size - thickness * 2;

  return (
    <div className="spectrum-ring-wrap" style={{ width: size, height: size }}>
      <div
        className={`spectrum-ring${sweeping ? ' sweeping' : ''}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
      <div
        className="spectrum-ring-inner"
        style={{ width: innerSize, height: innerSize }}
      >
        {children}
      </div>
    </div>
  );
}
