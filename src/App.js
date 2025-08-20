import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import CameraManagement from './pages/CameraManagement';
import LicensePlateRecords from './pages/LicensePlateRecords';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <div className="container mt-4">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/manage" element={<CameraManagement />} />
            <Route path="/records" element={<LicensePlateRecords />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;