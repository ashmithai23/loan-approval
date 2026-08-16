import React from 'react';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  ShieldAlert, 
  History, 
  BarChart3, 
  BrainCircuit, 
  Scale 
} from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'predict', label: 'Loan Prediction', icon: FileSpreadsheet },
  { id: 'risk', label: 'Risk Analysis', icon: ShieldAlert },
  { id: 'history', label: 'Applicant History', icon: History },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'performance', label: 'Model Performance', icon: BrainCircuit },
  { id: 'fairness', label: 'Fairness & AI Ethics', icon: Scale },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <BrainCircuit size={22} />
        </div>
        <div>
          <h1 className="logo-title">LoanAI Pro</h1>
          <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>Decision Support System</span>
        </div>
      </div>

      <nav className="sidebar-menu">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>
          ML Model v1.0 (Scikit-Learn)
        </div>
      </div>
    </aside>
  );
}
