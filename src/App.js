/**
 * Main App Component
 * Sets up routing and authentication context
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Dashboard Pages
import AdminDashboard from './pages/dashboards/AdminDashboard';
import DoctorDashboard from './pages/dashboards/DoctorDashboard';
import PatientDashboard from './pages/dashboards/PatientDashboard';
import NurseDashboard from './pages/dashboards/NurseDashboard';
import ReceptionistDashboard from './pages/dashboards/ReceptionistDashboard';

// Other Pages
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Documents from './pages/Documents';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes - Admin */}
            <Route
              path="/admin/dashboard"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <Analytics />
                </PrivateRoute>
              }
            />
            
            {/* Protected Routes - Doctor */}
            <Route
              path="/doctor/dashboard"
              element={
                <PrivateRoute allowedRoles={['doctor']}>
                  <DoctorDashboard />
                </PrivateRoute>
              }
            />
            
            {/* Protected Routes - Patient */}
            <Route
              path="/patient/dashboard"
              element={
                <PrivateRoute allowedRoles={['patient']}>
                  <PatientDashboard />
                </PrivateRoute>
              }
            />
            
            {/* Protected Routes - Nurse */}
            <Route
              path="/nurse/dashboard"
              element={
                <PrivateRoute allowedRoles={['nurse']}>
                  <NurseDashboard />
                </PrivateRoute>
              }
            />
            
            {/* Protected Routes - Receptionist */}
            <Route
              path="/receptionist/dashboard"
              element={
                <PrivateRoute allowedRoles={['receptionist']}>
                  <ReceptionistDashboard />
                </PrivateRoute>
              }
            />
            
            {/* Common Protected Routes */}
            <Route
              path="/patients"
              element={
                <PrivateRoute allowedRoles={['admin', 'doctor', 'nurse', 'receptionist']}>
                  <Patients />
                </PrivateRoute>
              }
            />
            <Route
              path="/doctors"
              element={<PrivateRoute><Doctors /></PrivateRoute>}
            />
            <Route
              path="/appointments"
              element={<PrivateRoute><Appointments /></PrivateRoute>}
            />
            <Route
              path="/documents"
              element={<PrivateRoute><Documents /></PrivateRoute>}
            />
            <Route
              path="/profile"
              element={<PrivateRoute><Profile /></PrivateRoute>}
            />
            
            {/* Default Route */}
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

