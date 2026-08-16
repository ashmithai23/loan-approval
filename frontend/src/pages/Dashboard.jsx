import React, { useEffect, useState } from 'react';
import { 
  FileCheck, 
  CheckCircle2, 
  XCircle, 
  DollarSign, 
  TrendingUp, 
  ArrowUpRight 
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { getAnalytics, getApplications } from '../services/api';

export default function Dashboard({ onNavigateToPredict }) {
  const [analytics, setAnalytics] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [analyticsRes, appsRes] = await Promise.all([
          getAnalytics(),
          getApplications(6)
        ]);
        setAnalytics(analyticsRes.data);
        setRecentApps(appsRes.data);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return <div style={{ color: '#94a3b8', padding: '2rem' }}>Loading AI Dashboard...</div>;
  }

  const pieData = [
    { name: 'Approved', value: analytics?.approved_applications || 0, color: '#10b981' },
    { name: 'Rejected', value: analytics?.rejected_applications || 0, color: '#ef4444' }
  ];

  return (
    <div>
      {/* Metrics Banner */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
            <FileCheck size={24} />
          </div>
          <div>
            <div className="stat-label">Total Evaluated Applications</div>
            <div className="stat-value">{analytics?.total_applications?.toLocaleString() || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div className="stat-label">ML Approval Rate</div>
            <div className="stat-value" style={{ color: '#10b981' }}>{analytics?.approval_rate_pct || 0}%</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
            <XCircle size={24} />
          </div>
          <div>
            <div className="stat-label">ML Rejection Rate</div>
            <div className="stat-value" style={{ color: '#ef4444' }}>{analytics?.rejection_rate_pct || 0}%</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <div className="stat-label">Avg Loan Requested</div>
            <div className="stat-value">${analytics?.average_loan_amount_k || 0}k</div>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Recent Applications Table */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div className="card-title" style={{ margin: 0 }}>
              <TrendingUp size={20} style={{ color: '#3b82f6' }} />
              <span>Recent Model Decision History</span>
            </div>
            <button onClick={onNavigateToPredict} className="btn-primary" style={{ padding: '0.45rem 0.95rem', fontSize: '0.85rem' }}>
              <span>Evaluate New Applicant</span>
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Income ($)</th>
                  <th>Loan Amount</th>
                  <th>Credit History</th>
                  <th>Decision</th>
                  <th>Approval Prob</th>
                  <th>Risk Category</th>
                </tr>
              </thead>
              <tbody>
                {recentApps.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>
                      No applications recorded in SQLite yet. Click 'Evaluate New Applicant' to run a prediction!
                    </td>
                  </tr>
                ) : (
                  recentApps.map((app) => (
                    <tr key={app.id}>
                      <td style={{ fontWeight: 600, color: '#3b82f6' }}>#LP-{app.id}</td>
                      <td>${(app.applicant_income + app.coapplicant_income).toLocaleString()}</td>
                      <td>${app.loan_amount}k</td>
                      <td>{app.credit_history === 1.0 ? '1.0 (Clean)' : '0.0 (Default)'}</td>
                      <td>
                        <span style={{ 
                          color: app.prediction === 'Approved' ? '#10b981' : '#ef4444',
                          fontWeight: 700 
                        }}>
                          {app.prediction}
                        </span>
                      </td>
                      <td>{(app.approval_probability * 100).toFixed(1)}%</td>
                      <td>
                        <span className={
                          app.risk_category === 'Low Risk' ? 'badge-low-risk' :
                          app.risk_category === 'Medium Risk' ? 'badge-medium-risk' : 'badge-high-risk'
                        }>
                          {app.risk_category}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Approval Rate Donut Chart */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="card-title" style={{ width: '100%' }}>
            <span>Approval vs Rejection Ratio</span>
          </div>
          <div style={{ width: '100%', height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
