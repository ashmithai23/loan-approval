import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, AlertOctagon, HelpCircle } from 'lucide-react';
import { getRiskAssessment } from '../services/api';

export default function RiskAnalysisPage() {
  const [inc, setInc] = useState(6000);
  const [loan, setLoan] = useState(200);
  const [term, setTerm] = useState(360);
  const [credit, setCredit] = useState(1.0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAssess = async () => {
    setLoading(true);
    try {
      const res = await getRiskAssessment({
        ApplicantIncome: inc,
        CoapplicantIncome: 0,
        LoanAmount: loan,
        Loan_Amount_Term: term,
        Credit_History: credit,
        Education: 'Graduate',
        Self_Employed: 'No',
        Dependents: '0',
        Property_Area: 'Urban'
      });
      setResult(res.data);
    } catch (err) {
      console.error("Risk assessment error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
      {/* Risk Tiers Explanation */}
      <div className="card">
        <div className="card-title">
          <ShieldAlert size={22} style={{ color: '#f59e0b' }} />
          <span>Risk Classification Taxonomy</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '12px', padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: 700, fontSize: '1rem' }}>
              <ShieldCheck size={18} />
              <span>Low Risk Profile (Tier 1)</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '0.4rem', lineHeight: 1.5 }}>
              Requirements: Approval probability &ge; 70%, clean credit history (1.0), and Debt-to-Income (DTI) ratio &le; 45%. Characterized by strong repayment capacity and high creditworthiness.
            </p>
          </div>

          <div style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: '12px', padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', fontWeight: 700, fontSize: '1rem' }}>
              <ShieldAlert size={18} />
              <span>Medium Risk Profile (Tier 2)</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '0.4rem', lineHeight: 1.5 }}>
              Requirements: Approval probability between 40%–70% or elevated DTI ratio (45%–65%). Requires manual underwriting verification or additional collateral buffer.
            </p>
          </div>

          <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '12px', padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444', fontWeight: 700, fontSize: '1rem' }}>
              <AlertOctagon size={18} />
              <span>High Risk Profile (Tier 3)</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '0.4rem', lineHeight: 1.5 }}>
              Requirements: Approval probability &lt; 40%, prior loan default record (Credit_History = 0.0), or extreme DTI burden (&gt; 65%). High probability of credit default.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Risk Assessor */}
      <div className="card">
        <div className="card-title">
          <span>Interactive Risk Assessment Tool</span>
        </div>

        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label className="form-label">Applicant Monthly Income ($)</label>
          <input type="number" className="form-input" value={inc} onChange={(e) => setInc(Number(e.target.value))} />
        </div>

        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label className="form-label">Requested Loan Amount ($ Thousands)</label>
          <input type="number" className="form-input" value={loan} onChange={(e) => setLoan(Number(e.target.value))} />
        </div>

        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label className="form-label">Credit History</label>
          <select className="form-select" value={credit} onChange={(e) => setCredit(Number(e.target.value))}>
            <option value={1.0}>1.0 (Clean Credit Record)</option>
            <option value={0.0}>0.0 (Prior Default Record)</option>
          </select>
        </div>

        <button onClick={handleAssess} disabled={loading} className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
          {loading ? 'Evaluating...' : 'Compute Risk Assessment'}
        </button>

        {result && (
          <div style={{ marginTop: '1.5rem', background: '#0b1120', padding: '1.25rem', borderRadius: '12px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Risk Assessment Outcome</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginTop: '0.2rem' }}>
              <span className={
                result.risk_category === 'Low Risk' ? 'badge-low-risk' :
                result.risk_category === 'Medium Risk' ? 'badge-medium-risk' : 'badge-high-risk'
              }>
                {result.risk_category}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Approval Probability</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#10b981' }}>{(result.approval_probability * 100).toFixed(1)}%</div>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Calculated DTI</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#3b82f6' }}>{(result.metrics.dti_ratio * 100).toFixed(1)}%</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
