/**
 * Receptionist Dashboard
 * Overview page for receptionists
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ReceptionistDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await axios.get(`${API_URL}/appointments`, {
        params: { limit: 10 }
      });
      
      const todayAppts = response.data.appointments.filter(apt => {
        const aptDate = new Date(apt.appointmentDate).toISOString().split('T')[0];
        return aptDate === today;
      });
      
      setAppointments(todayAppts);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="spinner"><div></div></div>;
  }

  return (
    <div className="container">
      <h1>Receptionist Dashboard</h1>
      <p className="dashboard-subtitle">Manage appointments and patient registrations.</p>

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
                  <p>Dr. {apt.doctor?.firstName} {apt.doctor?.lastName}</p>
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
        <Link to="/patients" className="btn btn-primary">Manage Patients</Link>
        <Link to="/appointments" className="btn btn-primary">Manage Appointments</Link>
        <Link to="/doctors" className="btn btn-secondary">View Doctors</Link>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;

