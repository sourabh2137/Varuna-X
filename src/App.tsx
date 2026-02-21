import React, { useState } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { ZoneAnalysis } from './components/ZoneAnalysis';
import { SmartValves } from './components/SmartValves';
import { Complaints } from './components/Complaints';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import './i18n';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', name: '📊 Dashboard' },
    { id: 'complaints', name: '📋 Complaints' },
    { id: 'zones', name: '🗺️ Zones' },
    { id: 'valves', name: '🚰 Valves' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header>
        <LanguageSwitcher />
      </Header>
      <nav className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-semibold transition-all duration-200 border-b-2 ${
                  activeTab === tab.id
                    ? 'border-cyan-500 text-cyan-400 bg-slate-700/50'
                    : 'border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-700/30'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-8 px-4">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'complaints' && <Complaints />}
        {activeTab === 'zones' && <ZoneAnalysis />}
        {activeTab === 'valves' && <SmartValves />}
      </main>
    </div>
  );
}

export default App;