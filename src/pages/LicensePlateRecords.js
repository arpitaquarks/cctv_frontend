import React, { useState, useEffect } from 'react';
import axios from 'axios';

function LicensePlateRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    plateNumber: '',
    startDate: '',
    endDate: '',
    cameraId: ''
  });
  const [cameras, setCameras] = useState([]);

  useEffect(() => {
    fetchRecords();
    fetchCameras();
  }, []);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/license-plates', {
        params: filters
      });
      setRecords(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch license plate records');
      setLoading(false);
      console.error('Error fetching records:', err);
    }
  };

  const fetchCameras = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/cameras');
      setCameras(response.data);
    } catch (err) {
      console.error('Error fetching cameras:', err);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchRecords();
  };

  const handleClearFilters = () => {
    setFilters({
      plateNumber: '',
      startDate: '',
      endDate: '',
      cameraId: ''
    });
    // After clearing, fetch all records
    setTimeout(fetchRecords, 0);
  };

  if (loading && records.length === 0) {
    return <div className="text-center mt-5"><div className="spinner-border"></div></div>;
  }

  return (
    <div>
      <h2>License Plate Records</h2>
      
      {error && <div className="alert alert-danger mt-3">{error}</div>}
      
      <div className="card mb-4">
        <div className="card-header">Filter Records</div>
        <div className="card-body">
          <form onSubmit={handleFilterSubmit}>
            <div className="row">
              <div className="col-md-3 mb-3">
                <label className="form-label">Plate Number</label>
                <input
                  type="text"
                  className="form-control"
                  name="plateNumber"
                  value={filters.plateNumber}
                  onChange={handleFilterChange}
                />
              </div>
              <div className="col-md-3 mb-3">
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="startDate"
                  value={filters.startDate}
                  onChange={handleFilterChange}
                />
              </div>
              <div className="col-md-3 mb-3">
                <label className="form-label">End Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="endDate"
                  value={filters.endDate}
                  onChange={handleFilterChange}
                />
              </div>
              <div className="col-md-3 mb-3">
                <label className="form-label">Camera</label>
                <select
                  className="form-select"
                  name="cameraId"
                  value={filters.cameraId}
                  onChange={handleFilterChange}
                >
                  <option value="">All Cameras</option>
                  {cameras.map(camera => (
                    <option key={camera.id} value={camera.id}>
                      {camera.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="d-flex">
              <button type="submit" className="btn btn-primary me-2">
                Apply Filters
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {records.length === 0 ? (
        <div className="alert alert-info">No license plate records found.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Plate Number</th>
                <th>Image</th>
                <th>Camera</th>
                <th>Date/Time</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {records.map(record => (
                <tr key={record.id}>
                  <td>{record.plateNumber}</td>
                  <td>
                    <img 
                      src={record.imagePath} 
                      alt={`License plate ${record.plateNumber}`}
                      className="plate-image"
                    />
                  </td>
                  <td>{record.cameraName}</td>
                  <td>{new Date(record.timestamp).toLocaleString()}</td>
                  <td>{record.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default LicensePlateRecords;