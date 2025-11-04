/**
 * Documents Page
 * Upload and manage documents
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './ListPage.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Documents = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [uploadData, setUploadData] = useState({
    patient: '',
    title: '',
    description: '',
    documentType: 'other',
    file: null
  });
  const [patients, setPatients] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchDocuments();
    if (user?.role === 'doctor' || user?.role === 'admin') {
      fetchPatients();
    }
  }, [page]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/documents`, {
        params: {
          page,
          limit: 10
        }
      });
      
      setDocuments(response.data.documents);
      setTotalPages(response.data.pagination.pages);
      setLoading(false);
    } catch (err) {
      setError('Failed to load documents');
      setLoading(false);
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

  const handleFileChange = (e) => {
    setUploadData({ ...uploadData, file: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('file', uploadData.file);
      formData.append('patient', user?.role === 'patient' ? (user._id || user.id) : uploadData.patient);
      formData.append('title', uploadData.title);
      formData.append('description', uploadData.description);
      formData.append('documentType', uploadData.documentType);

      await axios.post(`${API_URL}/documents`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setShowModal(false);
      setUploadData({
        patient: '',
        title: '',
        description: '',
        documentType: 'other',
        file: null
      });
      fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload document');
    }
  };

  const handleDownload = async (documentId, fileName) => {
    try {
      const response = await axios.get(`${API_URL}/documents/${documentId}/download`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Failed to download document');
    }
  };

  if (loading && documents.length === 0) {
    return <div className="container"><div className="spinner"><div></div></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Documents</h1>
        {(user?.role === 'doctor' || user?.role === 'admin') && (
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            + Upload Document
          </button>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        <h2>Document List</h2>
        {documents.length === 0 ? (
          <p>No documents found.</p>
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Type</th>
                    <th>Upload Date</th>
                    <th>Verified</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc._id}>
                      <td>{doc.title}</td>
                      <td>{doc.patient?.firstName} {doc.patient?.lastName}</td>
                      <td>Dr. {doc.doctor?.firstName} {doc.doctor?.lastName}</td>
                      <td>{doc.documentType}</td>
                      <td>{new Date(doc.createdAt).toLocaleDateString()}</td>
                      <td>
                        {doc.isVerified ? (
                          <span className="success">✓ Verified</span>
                        ) : (
                          <span className="error">Not Verified</span>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleDownload(doc._id, doc.fileName)}
                          className="btn btn-small btn-primary"
                        >
                          Download
                        </button>
                      </td>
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
            <h2>Upload Document</h2>
            <form onSubmit={handleSubmit}>
              {(user?.role === 'doctor' || user?.role === 'admin') && (
                <div className="input-group">
                  <label>Patient</label>
                  <select
                    value={uploadData.patient}
                    onChange={(e) => setUploadData({ ...uploadData, patient: e.target.value })}
                    required={user?.role !== 'patient'}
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
                <label>Title</label>
                <input
                  type="text"
                  value={uploadData.title}
                  onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                  required
                  placeholder="Document title"
                />
              </div>
              
              <div className="input-group">
                <label>Description</label>
                <textarea
                  value={uploadData.description}
                  onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                  placeholder="Document description (optional)"
                />
              </div>
              
              <div className="input-group">
                <label>Document Type</label>
                <select
                  value={uploadData.documentType}
                  onChange={(e) => setUploadData({ ...uploadData, documentType: e.target.value })}
                >
                  <option value="prescription">Prescription</option>
                  <option value="test-report">Test Report</option>
                  <option value="x-ray">X-Ray</option>
                  <option value="scan">Scan</option>
                  <option value="certificate">Certificate</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="input-group">
                <label>File (PDF, DOC, Image)</label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  required
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
              </div>
              
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Upload</button>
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

export default Documents;

