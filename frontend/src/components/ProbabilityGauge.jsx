import React from 'react';

export default function ProbabilityGauge({ probability = 0.5 }) {
  const percentage = Math.round(probability * 100);
  
  // Calculate SVG arc parameters
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let gaugeColor = '#10b981'; // Green
  let label = 'Likely Approved';
  if (percentage < 45) {
    gaugeColor = '#ef4444'; // Red
    label = 'Likely Rejected';
  } else if (percentage < 70) {
    gaugeColor = '#f59e0b'; // Amber
    label = 'Conditional / Medium Risk';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ position: 'relative', width: '180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="180" height="180" viewBox="0 0 180 180" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            stroke="#1e293b"
            strokeWidth="14"
            fill="transparent"
          />
          {/* Foreground animated progress circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            stroke={gaugeColor}
            strokeWidth="14"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{ transition: 'stroke-dashoffset 1s ease-in-out, stroke 0.5s ease' }}
          />
        </svg>
        <div style={{ position: 'absolute', textAlign: 'center' }}>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: 'white', lineHeight: 1 }}>
            {percentage}%
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Approval Prob
          </div>
        </div>
      </div>
      <div style={{ 
        marginTop: '0.5rem', 
        fontSize: '1rem', 
        fontWeight: 700, 
        color: gaugeColor,
        background: `${gaugeColor}15`,
        padding: '0.35rem 1rem',
        borderRadius: '20px',
        border: `1px solid ${gaugeColor}40`
      }}>
        {label}
      </div>
    </div>
  );
}
