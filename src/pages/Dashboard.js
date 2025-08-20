import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CameraCard from '../components/CameraCard';

function Dashboard() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCameras = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/cameras');
        setCameras(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch cameras');
        setLoading(false);
        console.error('Error fetching cameras:', err);
      }
    };

    fetchCameras();
  }, []);

  if (loading) {
    return <div className="text-center mt-5"><div className="spinner-border"></div></div>;
  }

  if (error) {
    return <div className="alert alert-danger mt-3">{error}</div>;
  }

  return (
    <div>
      <h2>Camera Dashboard</h2>
      
      {cameras.length === 0 ? (
        <div className="alert alert-info mt-3">
          No cameras found. Add cameras from the Camera Management page.
        </div>
      ) : (
        <div className="camera-grid mt-4">
          {cameras.map(camera => (
            <CameraCard key={camera.id} camera={camera} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;