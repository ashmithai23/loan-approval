import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import PredictPage from './pages/PredictPage';
import RiskAnalysisPage from './pages/RiskAnalysisPage';
import ApplicantHistoryPage from './pages/ApplicantHistoryPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ModelPerformancePage from './pages/ModelPerformancePage';
import FairnessPage from './pages/FairnessPage';
import { checkHealth } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isHealthOk, setIsHealthOk] = useState(false);
  const [modelName, setModelName] = useState('Logistic Regression');

  useEffect(() => {
    async function verifyHealth() {
      try {
        const res = await checkHealth();
        if (res.data.status === 'healthy') {
          setIsHealthOk(true);
          if (res.data.best_model_name) {
            setModelName(res.data.best_model_name);
          }
        }
      } catch (err) {
        console.error("Backend health check failed:", err);
        setIsHealthOk(false);
      }
    }
    verifyHealth();
    const interval = setInterval(verifyHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const tabTitles = {
    dashboard: 'Executive AI Dashboard',
    predict: 'Loan Approval Predictor & XAI Decision Support',
    risk: 'Risk Tier Assessment & Analysis',
    history: 'Applicant Prediction Audit History',
    analytics: 'Exploratory & Target Data Analytics',
    performance: 'Model Benchmark & Performance Evaluation',
    fairness: 'Fairness, Bias Analysis & Responsible AI'
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigateToPredict={() => setActiveTab('predict')} />;
      case 'predict':
        return <PredictPage />;
      case 'risk':
        return <RiskAnalysisPage />;
      case 'history':
        return <ApplicantHistoryPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'performance':
        return <ModelPerformancePage />;
      case 'fairness':
        return <FairnessPage />;
      default:
        return <Dashboard onNavigateToPredict={() => setActiveTab('predict')} />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="main-wrapper">
        <Navbar activeTabTitle={tabTitles[activeTab]} isHealthOk={isHealthOk} modelName={modelName} />
        <main className="content-area">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
