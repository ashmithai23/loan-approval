import React from 'react';
import { Cpu, ShieldCheck } from 'lucide-react';

export default function Navbar({ activeTabTitle, isHealthOk, modelName }) {
  return (
    <header className="top-header">
      <div className="header-title-section">
        <h2 className="page-heading">{activeTabTitle}</h2>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div className="status-badge">
          <span className="status-dot"></span>
          <span>FastAPI Backend: {isHealthOk ? 'Active' : 'Offline'}</span>
        </div>

        <div className="status-badge" style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#3b82f6', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
          <Cpu size={14} />
          <span>Active Model: {modelName || 'Logistic Regression'}</span>
        </div>

        <div className="status-badge" style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#c084fc', borderColor: 'rgba(168, 85, 247, 0.3)' }}>
          <ShieldCheck size={14} />
          <span>XAI Enabled</span>
        </div>
      </div>
    </header>
  );
}
