import React, { useEffect, useState } from 'react';
import { History, Search, Filter, Eye, FileText } from 'lucide-react';
import { getApplications } from '../services/api';

export default function ApplicantHistoryPage() {
  const [apps, setApps] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await getApplications(100);
        setApps(res.data);
      } catch (err) {
        console.error("Error fetching applicant history:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  const filteredApps = apps.filter((app) => {
    const matchesSearch = app.id.toString().includes(searchTerm) || app.education.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || app.prediction.toUpperCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="card">
      <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={22} style={{ color: '#3b82f6' }} />
          <span>SQLite Application Audit Log</span>
        </div>
        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Total Saved Records: {apps.length}</span>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Search application ID or education status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ width: '200px' }}>
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Decisions</option>
            <option value="APPROVED">Approved Only</option>
            <option value="REJECTED">Rejected Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Timestamp</th>
              <th>Applicant Income</th>
              <th>Loan Amount</th>
              <th>Credit Hist</th>
              <th>Prediction</th>
              <th>Approval Prob</th>
              <th>Risk Tier</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>Loading records...</td></tr>
            ) : filteredApps.length === 0 ? (
              <tr><td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>No application records match your filter criteria.</td></tr>
            ) : (
              filteredApps.map((app) => (
                <tr key={app.id}>
                  <td style={{ fontWeight: 700, color: '#3b82f6' }}>#LP-{app.id}</td>
                  <td style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{new Date(app.timestamp).toLocaleString()}</td>
                  <td>${(app.applicant_income + app.coapplicant_income).toLocaleString()}</td>
                  <td>${app.loan_amount}k</td>
                  <td>{app.credit_history === 1.0 ? '1.0' : '0.0'}</td>
                  <td>
                    <span style={{ color: app.prediction === 'Approved' ? '#10b981' : '#ef4444', fontWeight: 700 }}>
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
                  <td>
                    <button 
                      onClick={() => setSelectedApp(app)}
                      className="btn-primary" 
                      style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem', background: '#1e293b', border: '1px solid #334155' }}
                    >
                      <Eye size={14} />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Detail Viewer */}
      {selectedApp && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ width: '550px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ color: 'white' }}>Application Record #LP-{selectedApp.id}</h3>
              <button 
                onClick={() => setSelectedApp(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', fontSize: '0.88rem', color: '#cbd5e1', marginBottom: '1rem' }}>
              <div><strong>Income:</strong> ${selectedApp.applicant_income.toLocaleString()}</div>
              <div><strong>Co-Applicant Income:</strong> ${selectedApp.coapplicant_income.toLocaleString()}</div>
              <div><strong>Loan Amount:</strong> ${selectedApp.loan_amount}k</div>
              <div><strong>Term:</strong> {selectedApp.loan_amount_term} Months</div>
              <div><strong>Credit History:</strong> {selectedApp.credit_history}</div>
              <div><strong>Education:</strong> {selectedApp.education}</div>
              <div><strong>Self Employed:</strong> {selectedApp.employment_status}</div>
              <div><strong>Property Area:</strong> {selectedApp.property_area}</div>
            </div>

            <div style={{ background: '#0b1120', padding: '1rem', borderRadius: '10px', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>AI Model Insight</div>
              <p style={{ fontSize: '0.85rem', color: 'white', marginTop: '0.3rem' }}>{selectedApp.ai_summary}</p>
            </div>

            <button onClick={() => setSelectedApp(null)} className="btn-primary" style={{ width: '100%', padding: '0.6rem' }}>
              Close Record
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
