// In src/components/CameraPlayer.js
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

function CameraPlayer({ camera, onCapture }) {
  const [streamInfo, setStreamInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const imgRef = useRef(null);
  const iframeRef = useRef(null);
  
  useEffect(() => {
    const fetchStreamUrl = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/cameras/${camera.id}/stream`);
        setStreamInfo(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch stream info');
        setLoading(false);
      }
    };
    
    fetchStreamUrl();
  }, [camera.id]);
  
  // For HTTP Image streams, refresh the image periodically
  useEffect(() => {
    let interval;
    
    if (streamInfo && streamInfo.playerType === 'http-image' && imgRef.current) {
      interval = setInterval(() => {
        // Add timestamp to prevent caching
        imgRef.current.src = `${streamInfo.streamUrl}?t=${Date.now()}`;
      }, streamInfo.refreshRate || 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [streamInfo]);
  
  // Function to capture current frame (for http-image player)
  const captureCurrentFrame = () => {
    if (imgRef.current && onCapture) {
      const canvas = document.createElement('canvas');
      canvas.width = imgRef.current.naturalWidth;
      canvas.height = imgRef.current.naturalHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(imgRef.current, 0, 0);
      
      const dataUrl = canvas.toDataURL('image/jpeg');
      onCapture(dataUrl);
    }
  };
  
  if (loading) {
    return <div className="d-flex justify-content-center align-items-center h-100">
      <div className="spinner-border text-light"></div>
    </div>;
  }
  
  if (error) {
    return <div className="d-flex justify-content-center align-items-center h-100 text-white">
      {error}
    </div>;
  }
  
  if (!streamInfo || !streamInfo.streamUrl) {
    return <div className="d-flex justify-content-center align-items-center h-100 text-white">
      No stream available
    </div>;
  }
  
  // Render different player types
  switch (streamInfo.playerType) {
    case 'rtsp':
      return (
        <div className="camera-player">
          <div className="alert alert-info">
            RTSP stream requires special player. Using snapshot view instead.
          </div>
          <img 
            src={`http://localhost:5000/api/cameras/${camera.id}/snapshot?t=${Date.now()}`} 
            alt={camera.name}
            className="w-100 h-100"
          />
          <button className="btn btn-primary mt-2" onClick={() => onCapture && onCapture()}>
            Capture Frame
          </button>
        </div>
      );
    
    case 'http-image':
      return (
        <div className="camera-player">
          <img 
            ref={imgRef}
            src={`${streamInfo.streamUrl}?t=${Date.now()}`} 
            alt={camera.name}
            className="w-100 h-100"
          />
          <button className="btn btn-primary mt-2" onClick={captureCurrentFrame}>
            Capture Frame
          </button>
        </div>
      );
    
    case 'iframe':
      return (
        <div className="camera-player">
          <iframe 
            ref={iframeRef}
            src={streamInfo.streamUrl} 
            title={camera.name}
            className="w-100 h-100"
            allowFullScreen
            sandbox="allow-forms allow-scripts allow-same-origin"
          />
          <button className="btn btn-primary mt-2" onClick={() => onCapture && onCapture()}>
            Capture Frame
          </button>
        </div>
      );
    
    default:
      return <div>Unsupported player type: {streamInfo.playerType}</div>;
  }
}

export default CameraPlayer;