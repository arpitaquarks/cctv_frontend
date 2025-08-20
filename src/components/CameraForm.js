import React, { useState, useEffect } from 'react';

function CameraForm({ initialValues, onSubmit, onCancel }) {
  const defaultValues = {
    name: '',
    ip: '',
    port: '80',
    username: '',
    password: '',
    brand: 'Hikvision',
    isANPR: false,
    streamType: 'rtsp',
    streamPath: '',
    location: ''
  };

  const [formData, setFormData] = useState(initialValues || defaultValues);
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    if (initialValues) {
      setFormData(initialValues);
    } else {
      setFormData(defaultValues);
    }
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    
    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }
    
    onSubmit(formData);
    
    if (!initialValues) {
      // Clear form after submission if adding new camera
      setFormData(defaultValues);
      setValidated(false);
    }
  };

  const brandOptions = [
    'Hikvision',
    'Dahua',
    'Axis',
    'Bosch',
    'Samsung',
    'Sony',
    'Panasonic',
    'Other'
  ];

  return (
    <form className={`needs-validation ${validated ? 'was-validated' : ''}`} noValidate onSubmit={handleSubmit}>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor="name" className="form-label">Camera Name</label>
          <input
            type="text"
            className="form-control"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <div className="invalid-feedback">
            Please provide a camera name.
          </div>
        </div>
        
        <div className="col-md-6 mb-3">
          <label htmlFor="location" className="form-label">Location</label>
          <input
            type="text"
            className="form-control"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor="ip" className="form-label">IP Address</label>
          <input
            type="text"
            className="form-control"
            id="ip"
            name="ip"
            value={formData.ip}
            onChange={handleChange}
            required
          />
          <div className="invalid-feedback">
            Please provide an IP address.
          </div>
        </div>
        
        <div className="col-md-6 mb-3">
          <label htmlFor="port" className="form-label">Port</label>
          <input
            type="text"
            className="form-control"
            id="port"
            name="port"
            value={formData.port}
            onChange={handleChange}
            required
          />
          <div className="invalid-feedback">
            Please provide a port number.
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor="username" className="form-label">Username</label>
          <input
            type="text"
            className="form-control"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
          />
          <div className="invalid-feedback">
            Please provide a username.
          </div>
        </div>
        
        <div className="col-md-6 mb-3">
          <label htmlFor="password" className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <div className="invalid-feedback">
            Please provide a password.
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor="brand" className="form-label">Camera Brand</label>
          <select
            className="form-select"
            id="brand"
            name="brand"
            value={formData.brand}
            onChange={handleChange}
            required
          >
            {brandOptions.map(brand => (
              <option key={brand} value={brand}>{brand}</option>
            ))}
          </select>
        </div>
        
        <div className="col-md-6 mb-3">
          <label htmlFor="streamType" className="form-label">Stream Type</label>
          <select
            className="form-select"
            id="streamType"
            name="streamType"
            value={formData.streamType}
            onChange={handleChange}
            required
          >
            <option value="rtsp">RTSP</option>
            <option value="http">HTTP</option>
            <option value="iframe">Browser Embed (iframe)</option>
          </select>
        </div>
      </div>

      <div className="mb-3">
        <label htmlFor="streamPath" className="form-label">
          Stream Path (Optional - leave blank to use brand default)
        </label>
        <input
          type="text"
          className="form-control"
          id="streamPath"
          name="streamPath"
          value={formData.streamPath}
          onChange={handleChange}
          placeholder={formData.brand === 'Hikvision' ? 'Default: /h264/ch1/main/av_stream' : 'Enter stream path'}
        />
        <div className="form-text">
          {formData.streamType === 'rtsp' && 'Example for Hikvision: /h264/ch1/main/av_stream'}
          {formData.streamType === 'http' && 'Example: /Streaming/channels/1/picture'}
          {formData.streamType === 'iframe' && 'Full URL to camera web interface'}
        </div>
      </div>

      <div className="mb-3 form-check">
        <input
          type="checkbox"
          className="form-check-input"
          id="isANPR"
          name="isANPR"
          checked={formData.isANPR}
          onChange={handleChange}
        />
        <label className="form-check-label" htmlFor="isANPR">
          This is an ANPR camera (Automatic Number Plate Recognition)
        </label>
      </div>

      <div className="d-flex">
        <button type="submit" className="btn btn-primary me-2">
          {initialValues ? 'Update Camera' : 'Add Camera'}
        </button>
        
        {onCancel && (
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default CameraForm;