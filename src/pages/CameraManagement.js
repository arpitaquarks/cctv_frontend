import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CameraForm from '../components/CameraForm';

function CameraManagement() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingCamera, setEditingCamera] = useState(null);

  useEffect(() => {
    fetchCameras();
  }, []);

  const fetchCameras = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/cameras');
      setCameras(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch cameras');
      setLoading(false);
      console.error('Error fetching cameras:', err);
    }
  };

  const handleAddCamera = async (cameraData) => {
    try {
      await axios.post('http://localhost:5000/api/cameras', cameraData);
      fetchCameras();
    } catch (err) {
      setError('Failed to add camera');
      console.error('Error adding camera:', err);
    }
  };

  const handleUpdateCamera = async (id, cameraData) => {
    try {
      await axios.put(`http://localhost:5000/api/cameras/${id}`, cameraData);
      setEditingCamera(null);
      fetchCameras();
    } catch (err) {
      setError('Failed to update camera');
      console.error('Error updating camera:', err);
    }
  };

  const handleDeleteCamera = async (id) => {
    if (window.confirm('Are you sure you want to delete this camera?')) {
      try {
        await axios.delete(`http://localhost:5000/api/cameras/${id}`);
        fetchCameras();
      } catch (err) {
        setError('Failed to delete camera');
        console.error('Error deleting camera:', err);
      }
    }
  };

  const startEdit = (camera) => {
    setEditingCamera(camera);
  };

  const cancelEdit = () => {
    setEditingCamera(null);
  };

  if (loading && cameras.length === 0) {
    return <div className="text-center mt-5"><div className="spinner-border"></div></div>;
  }

  return (
    <div>
      <h2>{editingCamera ? 'Edit Camera' : 'Add New Camera'}</h2>
      
      {error && <div className="alert alert-danger mt-3">{error}</div>}
      
      <CameraForm 
        initialValues={editingCamera} 
        onSubmit={editingCamera ? 
          (data) => handleUpdateCamera(editingCamera.id, data) : 
          handleAddCamera} 
        onCancel={editingCamera ? cancelEdit : undefined}
      />
      
      <hr className="my-4" />
      
      <h2>Manage Cameras</h2>
      
      {cameras.length === 0 ? (
        <div className="alert alert-info mt-3">No cameras found. Add a new camera above.</div>
      ) : (
        <div className="table-responsive mt-3">
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>Name</th>
                <th>IP/URL</th>
                <th>Brand</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cameras.map(camera => (
                <tr key={camera.id}>
                  <td>{camera.name}</td>
                  <td>{camera.ip}</td>
                  <td>{camera.brand}</td>
                  <td>{camera.isANPR ? 'ANPR' : 'Regular CCTV'}</td>
                  <td>
                    <span className={`badge ${camera.status === 'online' ? 'bg-success' : 'bg-danger'}`}>
                      {camera.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-sm btn-primary me-2" 
                      onClick={() => startEdit(camera)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-sm btn-danger" 
                      onClick={() => handleDeleteCamera(camera.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CameraManagement;