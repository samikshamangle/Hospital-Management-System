/**
 * Admin Dashboard
 * Overview page for administrators
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AdminDashboard = () => {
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
      setError('Failed to load dashboard statistics');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="spinner"><div></div></div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>
      <p className="dashboard-subtitle">Welcome! Here's an overview of your hospital management system.</p>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Patients</h3>
            <p className="stat-number">{stats.users.totalPatients}</p>
            <Link to="/patients" className="stat-link">View All →</Link>
          </div>

          <div className="stat-card">
            <h3>Total Doctors</h3>
            <p className="stat-number">{stats.users.totalDoctors}</p>
            <Link to="/doctors" className="stat-link">View All →</Link>
          </div>

          <div className="stat-card">
            <h3>Total Appointments</h3>
            <p className="stat-number">{stats.appointments.total}</p>
            <Link to="/appointments" className="stat-link">View All →</Link>
          </div>

          <div className="stat-card">
            <h3>Today's Appointments</h3>
            <p className="stat-number">{stats.appointments.today}</p>
            <Link to="/appointments" className="stat-link">View Today →</Link>
          </div>

          <div className="stat-card">
            <h3>Scheduled</h3>
            <p className="stat-number">{stats.appointments.scheduled}</p>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <p className="stat-number">{stats.appointments.completed}</p>
          </div>

          <div className="stat-card">
            <h3>Total Documents</h3>
            <p className="stat-number">{stats.documents.total}</p>
            <Link to="/documents" className="stat-link">View All →</Link>
          </div>

          <div className="stat-card">
            <h3>Analytics</h3>
            <p className="stat-number">📊</p>
            <Link to="/admin/analytics" className="stat-link">View Details →</Link>
          </div>
        </div>
      )}

      <div className="dashboard-actions">
        <Link to="/patients" className="btn btn-primary">Manage Patients</Link>
        <Link to="/doctors" className="btn btn-primary">Manage Doctors</Link>
        <Link to="/appointments" className="btn btn-primary">Manage Appointments</Link>
        <Link to="/admin/analytics" className="btn btn-secondary">View Analytics</Link>
      </div>
    </div>
  );
};

export default AdminDashboard;

