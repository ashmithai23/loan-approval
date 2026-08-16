import React, { useEffect, useState } from 'react';
import { BarChart3, PieChart as PieIcon } from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { getAnalytics } from '../services/api';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalyticsData() {
      try {
        const res = await getAnalytics();
        setData(res.data);
      } catch (err) {
        console.error("Error fetching analytics:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalyticsData();
  }, []);

  if (loading) return <div style={{ color: '#94a3b8', padding: '2rem' }}>Loading Analytics...</div>;

  // Transform distributions for Recharts
  const propertyAreaChartData = Object.entries(data?.property_area_distribution || {}).map(([area, statusMap]) => ({
    name: area,
    Approved: statusMap.Y || 0,
    Rejected: statusMap.N || 0
  }));

  const educationChartData = Object.entries(data?.education_distribution || {}).map(([edu, statusMap]) => ({
    name: edu,
    Approved: statusMap.Y || 0,
    Rejected: statusMap.N || 0
  }));

  const creditChartData = Object.entries(data?.credit_history_distribution || {}).map(([hist, statusMap]) => ({
    name: hist === '1.0' || hist === 1 ? 'Clean (1.0)' : 'Default (0.0)',
    Approved: statusMap.Y || 0,
    Rejected: statusMap.N || 0
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card">
        <div className="card-title">
          <BarChart3 size={22} style={{ color: '#3b82f6' }} />
          <span>Exploratory Feature & Target Correlations</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
          Real empirical distributions from the training dataset and recorded applications.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Property Area Chart */}
          <div style={{ background: '#0b1120', padding: '1.25rem', borderRadius: '14px', border: '1px solid #233152' }}>
            <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.95rem' }}>Approval Count by Property Location</h4>
            <div style={{ width: '100%', height: '260px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={propertyAreaChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
                  <Legend />
                  <Bar dataKey="Approved" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Rejected" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Education Chart */}
          <div style={{ background: '#0b1120', padding: '1.25rem', borderRadius: '14px', border: '1px solid #233152' }}>
            <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.95rem' }}>Approval Count by Education Qualification</h4>
            <div style={{ width: '100%', height: '260px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={educationChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
                  <Legend />
                  <Bar dataKey="Approved" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Rejected" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Credit History Distribution */}
        <div style={{ marginTop: '1.5rem', background: '#0b1120', padding: '1.25rem', borderRadius: '14px', border: '1px solid #233152' }}>
          <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.95rem' }}>Credit History Record vs Approval Outcome</h4>
          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={creditChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="Approved" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Rejected" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
