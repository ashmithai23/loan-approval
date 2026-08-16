import React, { useEffect, useState } from 'react';
import { BrainCircuit, Trophy, BarChart2, Activity } from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { getModelPerformance } from '../services/api';

export default function ModelPerformancePage() {
  const [metricsData, setMetricsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPerformance() {
      try {
        const res = await getModelPerformance();
        setMetricsData(res.data);
      } catch (err) {
        console.error("Error fetching model performance metrics:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPerformance();
  }, []);

  if (loading) return <div style={{ color: '#94a3b8', padding: '2rem' }}>Loading Model Performance Metrics...</div>;

  const results = metricsData?.results || {};
  const bestModelName = metricsData?.best_model || 'Logistic Regression';
  const bestMetrics = results[bestModelName] || {};
  const cm = bestMetrics.confusion_matrix || { tn: 0, fp: 0, fn: 0, tp: 0 };

  // Format data for comparison chart
  const comparisonData = Object.entries(results).map(([name, m]) => ({
    name,
    Accuracy: (m.accuracy * 100).toFixed(1),
    F1Score: (m.f1_score * 100).toFixed(1),
    ROCAUC: (m.roc_auc * 100).toFixed(1),
    CV_ROCAUC: (m.cv_roc_auc_mean * 100).toFixed(1)
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Best Model Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(99, 102, 241, 0.1))', borderColor: 'rgba(59, 130, 246, 0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Trophy size={26} />
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                Automated Best Model Selected
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white' }}>{bestModelName}</h3>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', textAlign: 'right' }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Test Accuracy</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#10b981' }}>{(bestMetrics.accuracy * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Test ROC-AUC</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#3b82f6' }}>{(bestMetrics.roc_auc * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>5-Fold CV ROC-AUC</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#c084fc' }}>{(bestMetrics.cv_roc_auc_mean * 100).toFixed(1)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Model Comparison Table */}
      <div className="card">
        <div className="card-title">
          <BrainCircuit size={22} style={{ color: '#3b82f6' }} />
          <span>Cross-Model Benchmark Evaluation</span>
        </div>

        <div className="table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Model Architecture</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1-Score</th>
                <th>Test ROC-AUC</th>
                <th>5-Fold CV Mean ROC-AUC</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(results).map(([name, m]) => {
                const isSelected = name === bestModelName;
                return (
                  <tr key={name} style={{ background: isSelected ? 'rgba(59, 130, 246, 0.08)' : 'transparent' }}>
                    <td style={{ fontWeight: 700, color: isSelected ? '#3b82f6' : 'white' }}>
                      {name} {isSelected && '🏆'}
                    </td>
                    <td>{(m.accuracy * 100).toFixed(1)}%</td>
                    <td>{(m.precision * 100).toFixed(1)}%</td>
                    <td>{(m.recall * 100).toFixed(1)}%</td>
                    <td>{(m.f1_score * 100).toFixed(1)}%</td>
                    <td style={{ fontWeight: 700, color: '#3b82f6' }}>{(m.roc_auc * 100).toFixed(1)}%</td>
                    <td>{(m.cv_roc_auc_mean * 100).toFixed(1)}% &plusmn; {(m.cv_roc_auc_std * 100).toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confusion Matrix and Comparison Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Confusion Matrix Visual Card */}
        <div className="card">
          <div className="card-title">
            <Activity size={20} style={{ color: '#10b981' }} />
            <span>Best Model Confusion Matrix</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '12px', padding: '1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: '#a7f3d0' }}>True Positive (TP)</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>{cm.tp}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Correctly Approved</div>
            </div>

            <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', padding: '1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: '#fecaca' }}>False Positive (FP)</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#ef4444' }}>{cm.fp}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Type I Error (False Approval)</div>
            </div>

            <div style={{ background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '12px', padding: '1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: '#fde68a' }}>False Negative (FN)</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f59e0b' }}>{cm.fn}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Type II Error (False Rejection)</div>
            </div>

            <div style={{ background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '12px', padding: '1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: '#93c5fd' }}>True Negative (TN)</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#3b82f6' }}>{cm.tn}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Correctly Rejected</div>
            </div>
          </div>
        </div>

        {/* Model ROC-AUC Comparison Chart */}
        <div className="card">
          <div className="card-title">
            <BarChart2 size={20} style={{ color: '#3b82f6' }} />
            <span>ROC-AUC Performance Comparison (%)</span>
          </div>

          <div style={{ width: '100%', height: '240px', marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis domain={[70, 100]} stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
                <Bar dataKey="ROCAUC" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
