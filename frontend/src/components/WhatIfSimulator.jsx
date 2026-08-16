import React, { useState, useEffect } from 'react';
import { Sliders, ArrowRight, RefreshCw } from 'lucide-react';
import { whatIfAnalysis } from '../services/api';

export default function WhatIfSimulator({ baseInput, basePrediction }) {
  const [modified, setModified] = useState({ ...baseInput });
  const [whatIfData, setWhatIfData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setModified({ ...baseInput });
  }, [baseInput]);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await whatIfAnalysis(baseInput, modified);
      setWhatIfData(res.data);
    } catch (err) {
      console.error("What-if simulation error:", err);
    } finally {
      setLoading(false);
    }
  };

  const delta = whatIfData ? whatIfData.probability_delta : 0;
  const modProb = whatIfData ? whatIfData.modified_prediction.approval_probability : basePrediction.approval_probability;

  return (
    <div className="card" style={{ background: '#0f172a', borderColor: '#334155' }}>
      <div className="card-title">
        <Sliders size={20} style={{ color: '#3b82f6' }} />
        <span>What-If Sensitivity Simulator</span>
      </div>

      <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
        Adjust variables to test how real-time changes impact the model's approval probability.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        <div className="form-group">
          <label className="form-label">
            Applicant Income ($): ${Number(modified.ApplicantIncome).toLocaleString()}
          </label>
          <input
            type="range"
            min="1000"
            max="30000"
            step="500"
            value={modified.ApplicantIncome}
            onChange={(e) => setModified({ ...modified, ApplicantIncome: Number(e.target.value) })}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Requested Loan Amount ($k): ${modified.LoanAmount}k
          </label>
          <input
            type="range"
            min="20"
            max="500"
            step="10"
            value={modified.LoanAmount}
            onChange={(e) => setModified({ ...modified, LoanAmount: Number(e.target.value) })}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Credit History</label>
          <select
            value={modified.Credit_History}
            onChange={(e) => setModified({ ...modified, Credit_History: Number(e.target.value) })}
            className="form-select"
          >
            <option value={1.0}>1.0 (Clean History / No Defaults)</option>
            <option value={0.0}>0.0 (Prior Default / Unfavorable)</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Property Location</label>
          <select
            value={modified.Property_Area}
            onChange={(e) => setModified({ ...modified, Property_Area: e.target.value })}
            className="form-select"
          >
            <option value="Urban">Urban</option>
            <option value="Semiurban">Semiurban</option>
            <option value="Rural">Rural</option>
          </select>
        </div>
      </div>

      <button onClick={handleSimulate} disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.65rem' }}>
        {loading ? <RefreshCw className="animate-spin" size={18} /> : <Sliders size={18} />}
        <span>Re-calculate Model Sensitivity</span>
      </button>

      {whatIfData && (
        <div style={{ marginTop: '1.25rem', padding: '1rem', background: '#1e293b', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Original Probability</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'white' }}>
              {(basePrediction.approval_probability * 100).toFixed(1)}%
            </div>
          </div>

          <ArrowRight size={24} style={{ color: delta >= 0 ? '#10b981' : '#ef4444' }} />

          <div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Simulated Probability</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: delta >= 0 ? '#10b981' : '#ef4444' }}>
              {(modProb * 100).toFixed(1)}%
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Probability Shift</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: delta >= 0 ? '#10b981' : '#ef4444' }}>
              {delta >= 0 ? `+${(delta * 100).toFixed(1)}%` : `${(delta * 100).toFixed(1)}%`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
