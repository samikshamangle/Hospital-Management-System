/**
 * Doctor Dashboard
 * Overview page for doctors
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch today's appointments
      const today = new Date().toISOString().split('T')[0];
      const appointmentsRes = await axios.get(`${API_URL}/appointments`, {
        params: { limit: 20 }
      });
      
      // Filter today's appointments
      const todayAppts = appointmentsRes.data.appointments.filter(apt => {
        const aptDate = new Date(apt.appointmentDate).toISOString().split('T')[0];
        return aptDate === today;
      });
      
      setAppointments(todayAppts.slice(0, 5));

      // Fetch stats if endpoint available
      try {
        const statsRes = await axios.get(`${API_URL}/analytics/doctor/current`);
        setStats(statsRes.data);
      } catch (err) {
        // Stats endpoint might not be available, continue without it
        console.log('Stats not available:', err.message);
      }

      setLoading(false);
    } catch (err) {
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="spinner"><div></div></div>;
  }

  return (
    <div className="container">
      <h1>Doctor Dashboard</h1>
      <p className="dashboard-subtitle">Manage your appointments and patient records.</p>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Appointments</h3>
            <p className="stat-number">{stats.appointments?.total || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Completed</h3>
            <p className="stat-number">{stats.appointments?.completed || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Upcoming</h3>
            <p className="stat-number">{stats.appointments?.upcoming || 0}</p>
          </div>
        </div>
      )}

      <div className="card">
        <h2>Today's Appointments</h2>
        {appointments.length === 0 ? (
          <p>No appointments scheduled for today.</p>
        ) : (
          <div className="appointment-list">
            {appointments.map((apt) => (
              <div key={apt._id} className="appointment-item">
                <div>
                  <strong>{apt.patient?.firstName} {apt.patient?.lastName}</strong>
                  <p>{apt.appointmentTime} - {apt.reason}</p>
                </div>
                <span className={`status-badge status-${apt.status}`}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        )}
        <Link to="/appointments" className="btn btn-primary">View All Appointments</Link>
      </div>

      <div className="dashboard-actions">
        <Link to="/appointments" className="btn btn-primary">Manage Appointments</Link>
        <Link to="/patients" className="btn btn-primary">View Patients</Link>
        <Link to="/documents" className="btn btn-secondary">Upload Documents</Link>
      </div>
    </div>
  );
};

export default DoctorDashboard;

