import React, { useState, useEffect } from 'react';
import { distributorAPI } from '../utils/api';
import { FaShippingFast, FaSignOutAlt, FaShieldAlt, FaMapMarkerAlt, FaTruck } from 'react-icons/fa';
import '../styles/Dashboard.css';

function DistributorDashboard({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [trackingData, setTrackingData] = useState({
    product_id: '',
    tracking_status: 'In Transit',
    current_location: '',
    temperature: '',
    humidity: '',
    transport_conditions: '',
    expected_delivery_date: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await distributorAPI.getProducts();
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    setTrackingData({
      ...trackingData,
      product_id: product.id
    });
  };

  const handleChange = (e) => {
    setTrackingData({
      ...trackingData,
      [e.target.name]: e.target.value
    });
  };

  const getCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}`
            );
            const data = await response.json();
            setTrackingData({
              ...trackingData,
              current_location: data.display_name || `${position.coords.latitude}, ${position.coords.longitude}`
            });
          } catch (error) {
            setTrackingData({
              ...trackingData,
              current_location: `${position.coords.latitude}, ${position.coords.longitude}`
            });
          }
        },
        (error) => {
          alert('Location access denied');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await distributorAPI.updateTracking(trackingData);
      alert('Tracking updated successfully!');
      setSelectedProduct(null);
      setTrackingData({
        product_id: '',
        tracking_status: 'In Transit',
        current_location: '',
        temperature: '',
        humidity: '',
        transport_conditions: '',
        expected_delivery_date: ''
      });
    } catch (error) {
      alert('Failed to update tracking: ' + (error.response?.data?.error || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <div className="sidebar-brand">
          <FaShieldAlt className="sidebar-brand-icon" />
          <span className="sidebar-brand-text">MediLedger</span>
        </div>

        <div className="sidebar-nav">
          <div className="sidebar-nav-item active">
            <FaTruck />
            <span>Tracking</span>
          </div>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-user-info">
            <div className="sidebar-user-avatar">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-details">
              <span className="sidebar-user-name">{user.username}</span>
              <span className="sidebar-user-role">{user.role}</span>
            </div>
          </div>
          <button onClick={onLogout} className="logout-btn">
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        <div className="dashboard-header">
          <h1>Distributor Dashboard</h1>
          <p>Update product tracking and transportation status</p>
        </div>

        <div className="dashboard-content">
          <div style={{ display: 'grid', gridTemplateColumns: selectedProduct ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
            {/* Products List */}
            <div className="section-card">
              <div className="section-header">
                <h2 className="section-title">
                  <FaShippingFast />
                  Available Products
                </h2>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {products.map(product => (
                  <div
                    key={product.id}
                    className="product-card"
                    onClick={() => handleProductSelect(product)}
                    style={{ 
                      cursor: 'pointer',
                      borderColor: selectedProduct?.id === product.id ? 'var(--primary)' : 'var(--border)',
                      background: selectedProduct?.id === product.id ? '#EFF6FF' : 'var(--surface)'
                    }}
                  >
                    <div className="product-header">
                      <div>
                        <h3 className="product-name">{product.name}</h3>
                        <span className="product-id">Batch: {product.batch_id.slice(0, 12)}...</span>
                      </div>
                      <span className="status-badge info">{product.medicine_type}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tracking Update Form */}
            {selectedProduct && (
              <div className="section-card">
                <div className="section-header">
                  <h2 className="section-title">
                    <FaMapMarkerAlt />
                    Update Tracking
                  </h2>
                </div>

                <div style={{ background: 'var(--background)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '0.5rem' }}>{selectedProduct.name}</h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Batch ID: {selectedProduct.batch_id}</p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>Tracking Status *</label>
                    <select
                      name="tracking_status"
                      value={trackingData.tracking_status}
                      onChange={handleChange}
                      required
                    >
                      <option value="In Transit">In Transit</option>
                      <option value="Warehouse">In Warehouse</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label><FaMapMarkerAlt /> Current Location *</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="text"
                        name="current_location"
                        value={trackingData.current_location}
                        onChange={handleChange}
                        placeholder="Enter location"
                        required
                        style={{ flex: 1 }}
                      />
                      <button type="button" onClick={getCurrentLocation} className="btn btn-secondary">
                        Auto-detect
                      </button>
                    </div>
                  </div>

                  <div className="form-grid">
                    <div className="form-group">
                      <label>Temperature (°C)</label>
                      <input
                        type="number"
                        step="0.1"
                        name="temperature"
                        value={trackingData.temperature}
                        onChange={handleChange}
                        placeholder="25.5"
                      />
                    </div>

                    <div className="form-group">
                      <label>Humidity (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        name="humidity"
                        value={trackingData.humidity}
                        onChange={handleChange}
                        placeholder="60"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Transport Conditions</label>
                    <textarea
                      name="transport_conditions"
                      value={trackingData.transport_conditions}
                      onChange={handleChange}
                      placeholder="Describe transport conditions..."
                      rows="3"
                    />
                  </div>

                  <div className="form-group">
                    <label>Expected Delivery Date</label>
                    <input
                      type="date"
                      name="expected_delivery_date"
                      value={trackingData.expected_delivery_date}
                      onChange={handleChange}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                    {loading ? 'Updating...' : 'Update Tracking'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DistributorDashboard;