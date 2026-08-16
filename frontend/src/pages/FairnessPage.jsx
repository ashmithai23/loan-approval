import React from 'react';
import { Scale, AlertTriangle, ShieldCheck, FileText, Info } from 'lucide-react';

export default function FairnessPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Disclaimer Card */}
      <div className="card" style={{ borderColor: 'rgba(245, 158, 11, 0.4)', background: 'rgba(245, 158, 11, 0.05)' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <AlertTriangle size={28} style={{ color: '#f59e0b', flexShrink: 0 }} />
          <div>
            <h3 style={{ color: '#fde68a', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem' }}>
              Educational AI/ML Decision-Support Disclaimer
            </h3>
            <p style={{ color: '#e2e8f0', fontSize: '0.88rem', lineHeight: 1.6 }}>
              This application is an educational decision-support project powered by statistical machine learning models. 
              Its predictions and probability outputs reflect patterns discovered in historical training datasets. 
              <strong> They DO NOT constitute a formal financial, legal, or binding credit decision by any commercial banking institution.</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Fairness & Responsible AI Principles Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-title">
            <Scale size={22} style={{ color: '#3b82f6' }} />
            <span>Fairness & Demographic Parity Analysis</span>
          </div>

          <p style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '1rem' }}>
            In automated lending ML systems, preventing demographic bias (e.g. differential treatment across gender or marital status) is paramount.
          </p>

          <div style={{ background: '#0b1120', padding: '1rem', borderRadius: '10px', marginBottom: '1rem' }}>
            <h4 style={{ color: '#60a5fa', fontSize: '0.9rem', marginBottom: '0.3rem' }}>Protected Attributes Policy</h4>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              The core statistical features driving predictions in this pipeline focus strictly on objective financial capacity metrics: <strong>Credit History, Debt-to-Income (DTI) ratio, Total Household Income, and Loan Burden</strong>.
            </p>
          </div>

          <div style={{ background: '#0b1120', padding: '1rem', borderRadius: '10px' }}>
            <h4 style={{ color: '#60a5fa', fontSize: '0.9rem', marginBottom: '0.3rem' }}>SMOTE & Resampling Guidelines</h4>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              To prevent data leakage, SMOTE / synthetic resampling techniques are applied strictly to training partitions, ensuring test evaluation datasets remain unpolluted real observations.
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <ShieldCheck size={22} style={{ color: '#10b981' }} />
            <span>Dataset Limitations & Governance</span>
          </div>

          <ul style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.8, paddingLeft: '1.2rem' }}>
            <li><strong>Sample Size Constraint:</strong> Historical datasets contain ~1,200 records. Real-world commercial banking underwriting models train on millions of historical loan repayment lifecycles.</li>
            <li><strong>Macroeconomic Volatility:</strong> The model assumes stable interest rates and economic inflation. High interest rate shifts may alter real-world default probabilities.</li>
            <li><strong>Unobserved Factors:</strong> Soft qualitative metrics (e.g., employment tenure, asset liquidity, credit bureau score history) are not fully captured in the baseline schema.</li>
          </ul>

          <div style={{ marginTop: '1.5rem', padding: '0.85rem', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '10px', fontSize: '0.82rem', color: '#93c5fd' }}>
            <strong>Human-in-the-Loop Architecture:</strong> AI output is designed strictly to assist human underwriting officers, not replace human judgment.
          </div>
        </div>
      </div>
    </div>
  );
}
