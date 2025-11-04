/**
 * Navigation Bar Component
 * Shows navigation links based on user role
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get dashboard path based on user role
  const getDashboardPath = () => {
    if (!user) return '/login';
    return `/${user.role}/dashboard`;
  };

  // Get user-friendly role name
  const getRoleName = (role) => {
    const roleNames = {
      admin: 'Admin',
      doctor: 'Doctor',
      patient: 'Patient',
      nurse: 'Nurse',
      receptionist: 'Receptionist'
    };
    return roleNames[role] || role;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={user ? getDashboardPath() : '/'} className="navbar-brand">
          🏥 Hospital Management
        </Link>
        
        {user ? (
          <div className="navbar-menu">
            <Link to={getDashboardPath()} className="navbar-link">
              Dashboard
            </Link>
            
            {/* Common links */}
            <Link to="/appointments" className="navbar-link">
              Appointments
            </Link>
            
            {/* Role-specific links */}
            {['admin', 'doctor', 'nurse', 'receptionist'].includes(user.role) && (
              <Link to="/patients" className="navbar-link">
                Patients
              </Link>
            )}
            
            {['admin', 'doctor', 'patient'].includes(user.role) && (
              <Link to="/doctors" className="navbar-link">
                Doctors
              </Link>
            )}
            
            {['admin', 'doctor', 'patient'].includes(user.role) && (
              <Link to="/documents" className="navbar-link">
                Documents
              </Link>
            )}
            
            {user.role === 'admin' && (
              <Link to="/admin/analytics" className="navbar-link">
                Analytics
              </Link>
            )}
            
            <Link to="/profile" className="navbar-link">
              Profile
            </Link>
            
            <div className="navbar-user">
              <span className="navbar-user-name">
                {user.firstName} {user.lastName}
              </span>
              <span className="navbar-user-role">
                ({getRoleName(user.role)})
              </span>
              <button onClick={handleLogout} className="btn btn-secondary btn-small">
                Logout
              </button>
            </div>
          </div>
        ) : (
          <div className="navbar-menu">
            <Link to="/login" className="navbar-link">
              Login
            </Link>
            <Link to="/register" className="navbar-link">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

