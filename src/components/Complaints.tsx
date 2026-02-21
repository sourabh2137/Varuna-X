import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Complaint } from '../types';
import { databaseService } from '../services/databaseService';

export const Complaints: React.FC = () => {
  const { t } = useTranslation();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComplaint, setNewComplaint] = useState({
    residentName: '',
    type: 'leak' as const,
    location: '',
    description: '',
    zone: ''
  });

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setLoading(true);
        const data = await databaseService.getAlerts(50);
        // Map alerts to complaints format if needed
        setComplaints((data || []) as any);
        setError(null);
      } catch (err) {
        console.error('Error fetching complaints:', err);
        setError('Failed to load complaints');
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const complaint = {
        message: newComplaint.description,
        severity: newComplaint.type,
        location: newComplaint.location,
        zone: newComplaint.zone,
        resident_name: newComplaint.residentName,
        status: 'pending'
      };
      await databaseService.createAlert(complaint);
      
      setNewComplaint({
        residentName: '',
        type: 'leak',
        location: '',
        description: '',
        zone: ''
      });
      
      // Refresh complaints list
      const data = await databaseService.getAlerts(50);
      setComplaints((data || []) as any);
    } catch (err) {
      console.error('Error creating complaint:', err);
      setError('Failed to submit complaint');
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'pending': return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'in-progress': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'resolved': return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <span className="text-4xl">📝</span>
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
            {t('complaints')}
          </h2>
          <p className="text-slate-400 text-sm">Report and track water-related issues</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Report Form */}
      <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl p-6 border border-slate-600">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-orange-400">+</span> {t('reportIssue')}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('residentComplaint')}
            </label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 bg-slate-600/50 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-orange-400 transition-colors"
              placeholder="Your name"
              value={newComplaint.residentName}
              onChange={(e) => setNewComplaint({...newComplaint, residentName: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('issueType')}
            </label>
            <select
              className="w-full px-4 py-2 bg-slate-600/50 border border-slate-500 rounded-lg text-white focus:outline-none focus:border-orange-400 transition-colors"
              value={newComplaint.type}
              onChange={(e) => setNewComplaint({...newComplaint, type: e.target.value as any})}
            >
              <option value="leak" className="bg-slate-700">💧 Leak</option>
              <option value="pressure" className="bg-slate-700">📉 Low Pressure</option>
              <option value="quality" className="bg-slate-700">🧪 Water Quality</option>
              <option value="other" className="bg-slate-700">⚠️ Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('location')}
            </label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 bg-slate-600/50 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-orange-400 transition-colors"
              placeholder="Where is the issue?"
              value={newComplaint.location}
              onChange={(e) => setNewComplaint({...newComplaint, location: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Zone
            </label>
            <select
              className="w-full px-4 py-2 bg-slate-600/50 border border-slate-500 rounded-lg text-white focus:outline-none focus:border-orange-400 transition-colors"
              value={newComplaint.zone}
              onChange={(e) => setNewComplaint({...newComplaint, zone: e.target.value})}
            >
              <option value="" className="bg-slate-700">Select Zone</option>
              <option value="Zone A" className="bg-slate-700">Zone A</option>
              <option value="Zone B" className="bg-slate-700">Zone B</option>
              <option value="Zone C" className="bg-slate-700">Zone C</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('description')}
            </label>
            <textarea
              required
              rows={3}
              className="w-full px-4 py-2 bg-slate-600/50 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-orange-400 transition-colors resize-none"
              placeholder="Describe the issue in detail..."
              value={newComplaint.description}
              onChange={(e) => setNewComplaint({...newComplaint, description: e.target.value})}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold py-2 rounded-lg transition-all duration-200 transform hover:shadow-lg hover:shadow-orange-500/50"
          >
            {t('submit')}
          </button>
        </form>
      </div>

      {/* Complaints List */}
      <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl shadow-xl border border-slate-600 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-600/50 bg-slate-800/50">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="text-orange-400">📋</span> {t('recentComplaints')}
          </h3>
        </div>
        {loading ? (
          <div className="px-6 py-8 text-center">
            <div className="inline-block animate-spin">
              <div className="w-8 h-8 border-4 border-slate-500 border-t-orange-400 rounded-full"></div>
            </div>
            <p className="text-slate-400 mt-3">Loading complaints...</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-slate-400">✨ No complaints yet. Keep up the good work!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-600/30 max-h-96 overflow-y-auto custom-scrollbar">
            {complaints.map((complaint) => (
              <div key={complaint.id} className="p-6 hover:bg-slate-700/50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-white">{complaint.residentName || 'Unknown'}</h4>
                    <p className="text-sm text-slate-400">📍 {complaint.location || 'Location not specified'}</p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(complaint.status || 'pending')}`}>
                    {complaint.status || 'pending'}
                  </span>
                </div>
                <p className="text-slate-300 mb-3">{complaint.description}</p>
                <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="text-amber-400">•</span> Type: <span className="text-slate-300 font-medium">{complaint.type}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="text-amber-400">•</span> Zone: <span className="text-slate-300 font-medium">{complaint.zone || 'N/A'}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="text-amber-400">•</span> {new Date(complaint.date || Date.now()).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};