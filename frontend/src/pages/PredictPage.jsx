import React, { useState } from 'react';
import { 
  Calculator, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  Printer, 
  Sparkles, 
  HelpCircle, 
  TrendingUp 
} from 'lucide-react';
import ProbabilityGauge from '../components/ProbabilityGauge';
import WhatIfSimulator from '../components/WhatIfSimulator';
import { predictLoan, getLoanRecommendation } from '../services/api';

const defaultForm = {
  ApplicantIncome: 5500,
  CoapplicantIncome: 1500,
  LoanAmount: 150,
  Loan_Amount_Term: 360,
  Credit_History: 1.0,
  Education: 'Graduate',
  Self_Employed: 'No',
  Dependents: '0',
  Property_Area: 'Urban',
  Gender: 'Male',
  Married: 'Yes'
};

export default function PredictPage() {
  const [formData, setFormData] = useState(defaultForm);
  const [prediction, setPrediction] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (formData.ApplicantIncome < 0) errs.ApplicantIncome = "Income cannot be negative";
    if (formData.CoapplicantIncome < 0) errs.CoapplicantIncome = "Income cannot be negative";
    if (formData.LoanAmount <= 0) errs.LoanAmount = "Loan amount must be greater than 0";
    if (formData.Loan_Amount_Term <= 0) errs.Loan_Amount_Term = "Term must be positive";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const [predRes, recRes] = await Promise.all([
        predictLoan(formData),
        getLoanRecommendation(formData)
      ]);
      setPrediction(predRes.data);
      setRecommendation(recRes.data);
    } catch (err) {
      console.error("Prediction API error:", err);
      alert("Error reaching prediction server. Ensure FastAPI backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: prediction ? '1.1fr 1fr' : '1fr', gap: '2rem' }}>
      {/* Form Section */}
      <div className="card">
        <div className="card-title">
          <Calculator size={22} style={{ color: '#3b82f6' }} />
          <span>Loan Evaluation Input Form</span>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label">Applicant Monthly Income ($)</label>
            <input
              type="number"
              className="form-input"
              value={formData.ApplicantIncome}
              onChange={(e) => setFormData({ ...formData, ApplicantIncome: Number(e.target.value) })}
              required
            />
            {errors.ApplicantIncome && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.ApplicantIncome}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Co-applicant Monthly Income ($)</label>
            <input
              type="number"
              className="form-input"
              value={formData.CoapplicantIncome}
              onChange={(e) => setFormData({ ...formData, CoapplicantIncome: Number(e.target.value) })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Requested Loan Amount ($ Thousands)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 150 for $150,000"
              value={formData.LoanAmount}
              onChange={(e) => setFormData({ ...formData, LoanAmount: Number(e.target.value) })}
              required
            />
            {errors.LoanAmount && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.LoanAmount}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Loan Term (Months)</label>
            <select
              className="form-select"
              value={formData.Loan_Amount_Term}
              onChange={(e) => setFormData({ ...formData, Loan_Amount_Term: Number(e.target.value) })}
            >
              <option value={120}>120 Months (10 Years)</option>
              <option value={180}>180 Months (15 Years)</option>
              <option value={240}>240 Months (20 Years)</option>
              <option value={360}>360 Months (30 Years)</option>
              <option value={480}>480 Months (40 Years)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Credit History Status</label>
            <select
              className="form-select"
              value={formData.Credit_History}
              onChange={(e) => setFormData({ ...formData, Credit_History: Number(e.target.value) })}
            >
              <option value={1.0}>1.0 — Clean Record (No Prior Defaults)</option>
              <option value={0.0}>0.0 — Prior Default / Unfavorable Record</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Education Qualification</label>
            <select
              className="form-select"
              value={formData.Education}
              onChange={(e) => setFormData({ ...formData, Education: e.target.value })}
            >
              <option value="Graduate">Graduate</option>
              <option value="Not Graduate">Not Graduate</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Self Employed</label>
            <select
              className="form-select"
              value={formData.Self_Employed}
              onChange={(e) => setFormData({ ...formData, Self_Employed: e.target.value })}
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Number of Dependents</label>
            <select
              className="form-select"
              value={formData.Dependents}
              onChange={(e) => setFormData({ ...formData, Dependents: e.target.value })}
            >
              <option value="0">0 Dependents</option>
              <option value="1">1 Dependent</option>
              <option value="2">2 Dependents</option>
              <option value="3+">3+ Dependents</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Property Location</label>
            <select
              className="form-select"
              value={formData.Property_Area}
              onChange={(e) => setFormData({ ...formData, Property_Area: e.target.value })}
            >
              <option value="Urban">Urban</option>
              <option value="Semiurban">Semiurban</option>
              <option value="Rural">Rural</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Marital Status</label>
            <select
              className="form-select"
              value={formData.Married}
              onChange={(e) => setFormData({ ...formData, Married: e.target.value })}
            >
              <option value="Yes">Married</option>
              <option value="No">Single / Unmarried</option>
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
              <Sparkles size={20} />
              <span>{loading ? 'Executing ML Inference Pipeline...' : 'Run AI Loan Approval Prediction'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Prediction Output Section */}
      {prediction && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Main Results Card */}
          <div className="card" style={{ borderColor: prediction.prediction === 'Approved' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="card-title" style={{ margin: 0 }}>
                <span>Model Prediction Output</span>
              </div>
              <button onClick={handlePrint} className="btn-primary" style={{ background: '#1e293b', border: '1px solid #334155', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                <Printer size={15} />
                <span>Export PDF Report</span>
              </button>
            </div>

            <ProbabilityGauge probability={prediction.approval_probability} />

            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <span className={
                prediction.risk_category === 'Low Risk' ? 'badge-low-risk' :
                prediction.risk_category === 'Medium Risk' ? 'badge-medium-risk' : 'badge-high-risk'
              }>
                {prediction.risk_category}
              </span>
            </div>

            {/* Financial Metrics Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', background: '#0b1120', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Total Income</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>
                  ${prediction.metrics.total_income.toLocaleString()}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Est. Monthly Payment</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>
                  ${prediction.metrics.monthly_payment.toFixed(0)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>DTI Ratio</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: prediction.metrics.dti_ratio > 0.45 ? '#ef4444' : '#10b981' }}>
                  {(prediction.metrics.dti_ratio * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* AI Summary Text */}
            <div style={{ background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '12px', padding: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#60a5fa', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
                <Sparkles size={16} />
                <span>AI Natural Language Insight</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#e2e8f0', lineHeight: 1.5 }}>
                {prediction.ai_summary}
              </p>
            </div>

            {/* Positive & Negative Factors */}
            <div style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.92rem', color: 'white', marginBottom: '0.6rem' }}>Top Positive Supporting Factors</h4>
              {prediction.positive_factors.map((f, i) => (
                <div key={i} className="factor-card factor-positive">
                  <CheckCircle size={16} style={{ color: '#10b981', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>{f.factor}:</strong> {f.detail}
                  </div>
                </div>
              ))}

              <h4 style={{ fontSize: '0.92rem', color: 'white', margin: '1rem 0 0.6rem 0' }}>Top Negative Risk Factors</h4>
              {prediction.negative_factors.length === 0 ? (
                <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>None identified for this strong applicant profile.</div>
              ) : (
                prediction.negative_factors.map((f, i) => (
                  <div key={i} className="factor-card factor-negative">
                    <AlertTriangle size={16} style={{ color: '#ef4444', flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>{f.factor}:</strong> {f.detail}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Maximum Loan Recommendation Widget */}
            {recommendation && (
              <div style={{ background: '#0b1120', border: '1px solid #334155', borderRadius: '12px', padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#f59e0b', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                  <TrendingUp size={16} />
                  <span>Max Suggested Safe Loan Cap</span>
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'white' }}>
                  ${recommendation.recommended_max_loan_k}k USD
                </div>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                  {recommendation.recommendation_reason}
                </p>
              </div>
            )}
          </div>

          {/* Interactive What-If Simulator */}
          <WhatIfSimulator baseInput={formData} basePrediction={prediction} />
        </div>
      )}
    </div>
  );
}
