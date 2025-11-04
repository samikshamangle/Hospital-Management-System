/**
 * Appointments Page
 * Display and manage appointments
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './ListPage.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    appointmentDate: '',
    appointmentTime: '',
    reason: '',
    notes: ''
  });
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchAppointments();
    if (user?.role === 'admin' || user?.role === 'receptionist') {
      fetchDoctors();
      fetchPatients();
    }
  }, [page, status]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/appointments`, {
        params: {
          page,
          limit: 10,
          status: status || undefined
        }
      });
      
      setAppointments(response.data.appointments);
      setTotalPages(response.data.pagination.pages);
      setLoading(false);
    } catch (err) {
      setError('Failed to load appointments');
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await axios.get(`${API_URL}/doctors`, { params: { limit: 100 } });
      setDoctors(response.data.doctors);
    } catch (err) {
      console.error('Failed to load doctors');
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await axios.get(`${API_URL}/patients`, { params: { limit: 100 } });
      setPatients(response.data.patients);
    } catch (err) {
      console.error('Failed to load patients');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // If patient, set patient ID to current user
      if (user?.role === 'patient') {
        formData.patient = user._id || user.id;
      }

      await axios.post(`${API_URL}/appointments`, formData);
      setShowModal(false);
      setFormData({
        patient: '',
        doctor: '',
        appointmentDate: '',
        appointmentTime: '',
        reason: '',
        notes: ''
      });
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create appointment');
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await axios.put(`${API_URL}/appointments/${appointmentId}`, { status: newStatus });
      fetchAppointments();
    } catch (err) {
      setError('Failed to update appointment status');
    }
  };

  if (loading && appointments.length === 0) {
    return <div className="container"><div className="spinner"><div></div></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Appointments</h1>
        {(user?.role === 'patient' || user?.role === 'admin' || user?.role === 'receptionist') && (
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            + New Appointment
          </button>
        )}
      </div>

      <div className="card">
        <div className="filter-group">
          <label>Filter by Status:</label>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option>
            <option value="scheduled">Scheduled</option>
            <option value="confirmed">Confirmed</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        <h2>Appointment List</h2>
        {appointments.length === 0 ? (
          <p>No appointments found.</p>
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                    {user?.role !== 'patient' && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt) => (
                    <tr key={apt._id}>
                      <td>{apt.patient?.firstName} {apt.patient?.lastName}</td>
                      <td>Dr. {apt.doctor?.firstName} {apt.doctor?.lastName}</td>
                      <td>{new Date(apt.appointmentDate).toLocaleDateString()}</td>
                      <td>{apt.appointmentTime}</td>
                      <td>{apt.reason}</td>
                      <td>
                        <span className={`status-badge status-${apt.status}`}>
                          {apt.status}
                        </span>
                      </td>
                      {user?.role !== 'patient' && (
                        <td>
                          <select
                            value={apt.status}
                            onChange={(e) => handleStatusChange(apt._id, e.target.value)}
                            className="status-select"
                          >
                            <option value="scheduled">Scheduled</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="btn btn-secondary"
                >
                  Previous
                </button>
                <span>Page {page} of {totalPages}</span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className="btn btn-secondary"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Appointment</h2>
            <form onSubmit={handleSubmit}>
              {(user?.role === 'admin' || user?.role === 'receptionist') && (
                <div className="input-group">
                  <label>Patient</label>
                  <select
                    value={formData.patient}
                    onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.firstName} {p.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              
              <div className="input-group">
                <label>Doctor</label>
                <select
                  value={formData.doctor}
                  onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
                  required
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      Dr. {d.firstName} {d.lastName} - {d.specialization}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="input-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.appointmentDate}
                  onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                  required
                />
              </div>
              
              <div className="input-group">
                <label>Time</label>
                <input
                  type="time"
                  value={formData.appointmentTime}
                  onChange={(e) => setFormData({ ...formData, appointmentTime: e.target.value })}
                  required
                />
              </div>
              
              <div className="input-group">
                <label>Reason</label>
                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  required
                  placeholder="Reason for appointment"
                />
              </div>
              
              <div className="input-group">
                <label>Notes (Optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes"
                />
              </div>
              
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Create</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;

