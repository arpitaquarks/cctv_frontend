import React, { useState, useEffect } from 'react';
import axios from 'axios';

function CameraCard({ camera }) {
  const [status, setStatus] = useState(camera.status);
  const [feedUrl, setFeedUrl] = useState('');
  const [streamType, setStreamType] = useState('');
  const [latestPlate, setLatestPlate] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(null);
  const imgRef = React.useRef(null);
  const [autoDetect, setAutoDetect] = useState(false);

  useEffect(() => {
    // Get camera stream URL
    const fetchStreamUrl = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/cameras/${camera.id}/stream`);
        if (response.data && response.data.streamUrl) {
          setFeedUrl(response.data.streamUrl);
          setStreamType(response.data.playerType || '');
          
          // If refresh rate is provided, set up interval for refresh
          if (response.data.refreshRate) {
            setRefreshInterval(response.data.refreshRate);
          }
        }
      } catch (err) {
        console.error('Error fetching stream URL:', err);
      }
    };

    // Get latest license plate for this camera
    const fetchLatestPlate = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/cameras/${camera.id}/latest-plate`);
        if (response.data) {
          setLatestPlate(response.data);
        }
      } catch (err) {
        console.error('Error fetching latest plate:', err);
      }
    };

    fetchStreamUrl();
    if (camera.isANPR) {
      fetchLatestPlate();
    }
    
    // Set up interval to check camera status
    const statusInterval = setInterval(async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/cameras/${camera.id}/status`);
        setStatus(response.data.status);
      } catch (err) {
        setStatus('offline');
        console.error('Error checking camera status:', err);
      }
    }, 30000); // check every 30 seconds

    return () => {
      clearInterval(statusInterval);
    };
  }, [camera.id, camera.isANPR]);

  const memoizedHandleCapturePlate = React.useCallback(() => {
    handleCapturePlate();
  }, [camera.id]); // Add camera.id as a dependency

  // Add this useEffect for auto-detection
  useEffect(() => {
    let interval;
    if (autoDetect && camera.isANPR && status === 'online') {
      interval = setInterval(() => {
        handleCapturePlate();
      }, 5000); // Capture every 5 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoDetect, camera.isANPR, status]);

  // Effect for refreshing HTTP image streams
  useEffect(() => {
    let interval;
    
    if (streamType === 'http-image' && refreshInterval && feedUrl && imgRef.current) {
      interval = setInterval(() => {
        // Add timestamp to prevent caching
        imgRef.current.src = `${feedUrl}?t=${Date.now()}`;
      }, refreshInterval);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [streamType, refreshInterval, feedUrl]);

  const handleCapturePlate = async () => {
    try {
      setIsCapturing(true);
      await axios.post(`http://localhost:5000/api/cameras/${camera.id}/capture-plate`);
      
      // Refresh latest plate
      const response = await axios.get(`http://localhost:5000/api/cameras/${camera.id}/latest-plate`);
      if (response.data) {
        setLatestPlate(response.data);
      }
      setIsCapturing(false);
    } catch (err) {
      console.error('Error capturing plate:', err);
      setIsCapturing(false);
    }
  };

  // In renderCameraFeed method of CameraCard.js
  const renderCameraFeed = () => {
    if (status !== 'online') {
      return (
        <div className="d-flex justify-content-center align-items-center h-100 text-white">
          Camera Offline
        </div>
      );
    }

    // Always use the snapshot endpoint for display in the dashboard
    return (
      <img 
        src={`http://localhost:5000/api/cameras/${camera.id}/snapshot?t=${Date.now()}`} 
        alt={camera.name}
        className="w-100 h-100 object-fit-cover"
        // Refresh image every 2 seconds
        onLoad={(e) => {
          setTimeout(() => {
            if (e.target) {
              e.target.src = `http://localhost:5000/api/cameras/${camera.id}/snapshot?t=${Date.now()}`;
            }
          }, 2000);
        }}
      />
    );
  };

  return (
    <div className="camera-card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">{camera.name}</h5>
        <span className={`badge ${status === 'online' ? 'bg-success' : 'bg-danger'}`}>
          {status}
        </span>
      </div>
      
      <div className="camera-feed">
        {renderCameraFeed()}
      </div>
      
      <div className="card-body">
        <div className="d-flex justify-content-between mb-2">
          <span><strong>IP:</strong> {camera.ip}</span>
          <span><strong>Brand:</strong> {camera.brand}</span>
        </div>
        <div className="mb-2">
          <strong>Type:</strong> {camera.isANPR ? 'ANPR Camera' : 'Regular CCTV'}
        </div>
        
        {status === 'online' && (
          <button 
            className="btn btn-primary w-100" 
            onClick={handleCapturePlate}
            disabled={isCapturing}
          >
            {isCapturing ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Processing...
              </>
            ) : (
              camera.isANPR ? 'Capture License Plate' : 'Capture & Recognize Plate'
            )}
          </button>
        )}
        
        {camera.isANPR && status === 'online' && (
          <div className="form-check mt-2">
            <input
              className="form-check-input"
              type="checkbox"
              id={`auto-detect-${camera.id}`}
              checked={autoDetect}
              onChange={(e) => setAutoDetect(e.target.checked)}
            />
            <label className="form-check-label" htmlFor={`auto-detect-${camera.id}`}>
              Auto-detect (5 sec intervals)
            </label>
          </div>
        )}
      </div>
      
      {latestPlate && (
        <div className="card-footer">
          <h6 className="d-flex justify-content-between">
            <span>Latest Detected Plate</span>
            <span className="badge bg-info">{latestPlate.confidence}% confidence</span>
          </h6>
          
          <div className="d-flex">
            <div className="position-relative me-3">
              <img 
                src={`http://localhost:5000${latestPlate.imagePath}`} 
                alt={`License plate ${latestPlate.plateNumber}`} 
                className="plate-image border"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/100x50?text=No+Image';
                }}
              />
              <div className="position-absolute bottom-0 start-0 end-0 text-center bg-dark bg-opacity-75 text-white">
                {latestPlate.plateNumber}
              </div>
            </div>
            <div>
              <div>
                <strong>Time:</strong> {new Date(latestPlate.timestamp).toLocaleString()}
              </div>
              <div>
                <button 
                  className="btn btn-sm btn-outline-secondary mt-2"
                  onClick={() => {
                    // You could add functionality to search for this plate
                    // or add it to a watchlist
                    alert(`Searching for plate: ${latestPlate.plateNumber}`);
                  }}
                >
                  Search Records
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-2">
        <button 
          className="btn btn-sm btn-outline-info w-100"
          onClick={() => {
            // Navigate to license plate records filtered by this camera
            window.location.href = `/records?cameraId=${camera.id}`;
          }}
        >
          View All Plate Records
        </button>
      </div>
    </div>
  );
}

export default CameraCard;