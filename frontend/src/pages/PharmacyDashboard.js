import React, { useState, useEffect } from 'react';
import { pharmacyAPI } from '../utils/api';
import { FaPills, FaSignOutAlt, FaShieldAlt, FaExclamationTriangle, FaStore } from 'react-icons/fa';
import '../styles/Dashboard.css';

function PharmacyDashboard({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [inventoryData, setInventoryData] = useState({
    product_id: '',
    batch_id: '',
    status: 'Received',
    quantity: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchAlerts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await pharmacyAPI.getProducts();
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await pharmacyAPI.getAlerts();
      setAlerts(response.data);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    setInventoryData({
      ...inventoryData,
      product_id: product.id,
      batch_id: product.batch_id
    });
  };

  const handleChange = (e) => {
    setInventoryData({
      ...inventoryData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await pharmacyAPI.addToInventory(inventoryData);
      alert('Product added to inventory successfully!');
      setSelectedProduct(null);
      setInventoryData({
        product_id: '',
        batch_id: '',
        status: 'Received',
        quantity: 0
      });
      fetchAlerts();
    } catch (error) {
      alert('Failed to add to inventory: ' + (error.response?.data?.error || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const checkExpiration = (expirationDate) => {
    const today = new Date();
    const expDate = new Date(expirationDate);
    const daysUntilExpiry = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) {
      return { status: 'expired', days: daysUntilExpiry, color: '#EF4444' };
    } else if (daysUntilExpiry <= 30) {
      return { status: 'expiring-soon', days: daysUntilExpiry, color: '#F59E0B' };
    }
    return { status: 'valid', days: daysUntilExpiry, color: '#10B981' };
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
            <FaStore />
            <span>Inventory</span>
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
          <h1>Pharmacy Dashboard</h1>
          <p>Manage inventory and monitor product expiration</p>
        </div>

        <div className="dashboard-content">
          {/* Expiration Alerts */}
          {alerts.length > 0 && (
            <div className="section-card" style={{ marginBottom: '1.5rem' }}>
              <div className="section-header">
                <h2 className="section-title" style={{ color: 'var(--warning)' }}>
                  <FaExclamationTriangle />
                  Expiration Alerts
                </h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                {alerts.map(product => {
                  const expInfo = checkExpiration(product.expiration_date);
                  return (
                    <div key={product.id} className="alert-card" style={{ borderLeftColor: expInfo.color }}>
                      <div className="alert-header">
                        <h3>{product.name}</h3>
                        <span className="alert-badge" style={{ backgroundColor: expInfo.color, color: 'white' }}>
                          {expInfo.status === 'expired' ? 'EXPIRED' : `${expInfo.days}d left`}
                        </span>
                      </div>
                      <p className="alert-detail">Batch: {product.batch_id.slice(0, 12)}...</p>
                      <p className="alert-detail">Expires: {new Date(product.expiration_date).toLocaleDateString()}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Products and Inventory */}
          <div style={{ display: 'grid', gridTemplateColumns: selectedProduct ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
            {/* Products List */}
            <div className="section-card">
              <div className="section-header">
                <h2 className="section-title">
                  <FaPills />
                  Available Products
                </h2>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {products.map(product => {
                  const expInfo = checkExpiration(product.expiration_date);
                  return (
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
                        <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column', alignItems: 'flex-end' }}>
                          <span className="status-badge info">{product.medicine_type}</span>
                          <span
                            className="status-badge"
                            style={{ 
                              backgroundColor: expInfo.status === 'expired' ? '#FEE2E2' : expInfo.status === 'expiring-soon' ? '#FEF3C7' : '#D1FAE5',
                              color: expInfo.status === 'expired' ? '#991B1B' : expInfo.status === 'expiring-soon' ? '#92400E' : '#065F46'
                            }}
                          >
                            {expInfo.status === 'expired' ? 'Expired' : expInfo.status === 'expiring-soon' ? 'Expiring Soon' : 'Valid'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inventory Form */}
            {selectedProduct && (
              <div className="section-card">
                <div className="section-header">
                  <h2 className="section-title">
                    <FaStore />
                    Add to Inventory
                  </h2>
                </div>

                <div style={{ background: 'var(--background)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '0.5rem' }}>{selectedProduct.name}</h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Batch ID: {selectedProduct.batch_id}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Type: {selectedProduct.medicine_type}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Form: {selectedProduct.medicine_form}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Expires: {new Date(selectedProduct.expiration_date).toLocaleDateString()}</p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>Status *</label>
                    <select
                      name="status"
                      value={inventoryData.status}
                      onChange={handleChange}
                      required
                    >
                      <option value="Received">Received</option>
                      <option value="Stocked">Stocked</option>
                      <option value="Sold">Sold</option>
                      <option value="Returned">Returned</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Quantity *</label>
                    <input
                      type="number"
                      name="quantity"
                      value={inventoryData.quantity}
                      onChange={handleChange}
                      placeholder="Enter quantity"
                      required
                      min="0"
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                    {loading ? 'Adding...' : 'Add to Inventory'}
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

export default PharmacyDashboard;