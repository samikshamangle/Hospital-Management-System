/**
 * Patient Dashboard
 * Overview page for patients
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch upcoming appointments
      const appointmentsRes = await axios.get(`${API_URL}/appointments`, {
        params: { limit: 5 }
      });
      
      const upcomingAppts = appointmentsRes.data.appointments
        .filter(apt => ['scheduled', 'confirmed'].includes(apt.status))
        .slice(0, 5);
      
      setAppointments(upcomingAppts);

      // Fetch recent documents
      const documentsRes = await axios.get(`${API_URL}/documents`, {
        params: { limit: 5 }
      });
      
      setDocuments(documentsRes.data.documents.slice(0, 5));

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
      <h1>Patient Dashboard</h1>
      <p className="dashboard-subtitle">Welcome! Manage your appointments and view your medical records.</p>

      <div className="dashboard-grid">
        <div className="card">
          <h2>Upcoming Appointments</h2>
          {appointments.length === 0 ? (
            <p>No upcoming appointments.</p>
          ) : (
            <div className="appointment-list">
              {appointments.map((apt) => (
                <div key={apt._id} className="appointment-item">
                  <div>
                    <strong>Dr. {apt.doctor?.firstName} {apt.doctor?.lastName}</strong>
                    <p>{new Date(apt.appointmentDate).toLocaleDateString()} at {apt.appointmentTime}</p>
                    <p>{apt.reason}</p>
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

        <div className="card">
          <h2>Recent Documents</h2>
          {documents.length === 0 ? (
            <p>No documents available.</p>
          ) : (
            <div className="document-list">
              {documents.map((doc) => (
                <div key={doc._id} className="document-item">
                  <div>
                    <strong>{doc.title}</strong>
                    <p>{doc.documentType} - {new Date(doc.createdAt).toLocaleDateString()}</p>
                  </div>
                  <a
                    href={`${API_URL}/documents/${doc._id}/download`}
                    className="btn btn-small btn-secondary"
                    download
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          )}
          <Link to="/documents" className="btn btn-primary">View All Documents</Link>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/doctors" className="btn btn-primary">Find a Doctor</Link>
        <Link to="/appointments" className="btn btn-primary">Book Appointment</Link>
        <Link to="/documents" className="btn btn-secondary">My Documents</Link>
      </div>
    </div>
  );
};

export default PatientDashboard;

