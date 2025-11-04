/**
 * Analytics Page
 * Display statistics and analytics (Admin only)
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ListPage.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/analytics/dashboard`);
      setStats(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load analytics');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><div className="spinner"><div></div></div></div>;
  }

  if (error) {
    return <div className="container"><div className="error">{error}</div></div>;
  }

  return (
    <div className="container">
      <h1>Analytics Dashboard</h1>
      <p className="dashboard-subtitle">Comprehensive statistics and insights</p>

      {stats && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Patients</h3>
              <p className="stat-number">{stats.users.totalPatients}</p>
            </div>
            <div className="stat-card">
              <h3>Total Doctors</h3>
              <p className="stat-number">{stats.users.totalDoctors}</p>
            </div>
            <div className="stat-card">
              <h3>Total Nurses</h3>
              <p className="stat-number">{stats.users.totalNurses}</p>
            </div>
            <div className="stat-card">
              <h3>Total Receptionists</h3>
              <p className="stat-number">{stats.users.totalReceptionists}</p>
            </div>
          </div>

          <div className="card">
            <h2>Appointment Statistics</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Appointments</h3>
                <p className="stat-number">{stats.appointments.total}</p>
              </div>
              <div className="stat-card">
                <h3>Scheduled</h3>
                <p className="stat-number">{stats.appointments.scheduled}</p>
              </div>
              <div className="stat-card">
                <h3>Confirmed</h3>
                <p className="stat-number">{stats.appointments.confirmed}</p>
              </div>
              <div className="stat-card">
                <h3>Completed</h3>
                <p className="stat-number">{stats.appointments.completed}</p>
              </div>
              <div className="stat-card">
                <h3>Cancelled</h3>
                <p className="stat-number">{stats.appointments.cancelled}</p>
              </div>
              <div className="stat-card">
                <h3>Today's Appointments</h3>
                <p className="stat-number">{stats.appointments.today}</p>
              </div>
              <div className="stat-card">
                <h3>Recent (7 days)</h3>
                <p className="stat-number">{stats.appointments.recent}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>Document Statistics</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Documents</h3>
                <p className="stat-number">{stats.documents.total}</p>
              </div>
              <div className="stat-card">
                <h3>Verified Documents</h3>
                <p className="stat-number">{stats.documents.verified}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;

