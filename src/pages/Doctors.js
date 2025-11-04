/**
 * Doctors Page
 * Display list of doctors
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ListPage.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchDoctors();
  }, [page, searchTerm, specialization]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/doctors`, {
        params: {
          page,
          limit: 10,
          search: searchTerm,
          specialization
        }
      });
      
      setDoctors(response.data.doctors);
      setTotalPages(response.data.pagination.pages);
      setLoading(false);
    } catch (err) {
      setError('Failed to load doctors');
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchDoctors();
  };

  if (loading && doctors.length === 0) {
    return <div className="container"><div className="spinner"><div></div></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Doctors</h1>
      </div>

      <div className="card">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search doctors by name or specialization..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <input
            type="text"
            placeholder="Filter by specialization..."
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
          {(searchTerm || specialization) && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSpecialization('');
                setPage(1);
              }}
              className="btn btn-secondary"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        <h2>Doctor List</h2>
        {doctors.length === 0 ? (
          <p>No doctors found.</p>
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Specialization</th>
                    <th>Qualification</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doctor) => (
                    <tr key={doctor._id}>
                      <td>{doctor.firstName} {doctor.lastName}</td>
                      <td>{doctor.email}</td>
                      <td>{doctor.specialization || 'N/A'}</td>
                      <td>{doctor.qualification || 'N/A'}</td>
                      <td>{doctor.phone || 'N/A'}</td>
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
    </div>
  );
};

export default Doctors;

