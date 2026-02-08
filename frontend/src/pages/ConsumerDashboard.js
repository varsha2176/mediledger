import React, { useState, useEffect } from 'react';
import config from '../config';
import { useNavigate } from 'react-router-dom';
import { consumerAPI } from '../utils/api';
import { FaQrcode, FaMobileAlt, FaShieldAlt, FaSignOutAlt, FaSearch, FaUser } from 'react-icons/fa';
import '../styles/Dashboard.css';

function ConsumerDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await consumerAPI.getProducts();
      setProducts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.batch_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.product_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <FaQrcode />
            <span>Products</span>
          </div>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-user-info">
            <div className="sidebar-user-avatar">
              <FaUser />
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
          <h1>Product QR Codes</h1>
          <p>Scan QR codes to verify product authenticity</p>
        </div>

        <div className="dashboard-content">
          {/* Instructions */}
          <div className="instructions-card">
            <FaMobileAlt className="instruction-icon" />
            <div>
              <h3>How to Scan QR Codes</h3>
              <ol>
                <li>Open your mobile phone's camera app</li>
                <li>Point the camera at any QR code below</li>
                <li>Tap the notification that appears</li>
                <li>View complete product journey and verification</li>
              </ol>
            </div>
          </div>

          {/* Search Bar */}
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by product name, batch ID, or product ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Products Section */}
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">
                <FaQrcode />
                Available Products
              </h2>
            </div>

            {loading ? (
              <div className="loading-spinner">Loading products...</div>
            ) : (
              <div className="products-grid">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <div key={product.id} className="product-card">
                      <div className="product-header">
                        <div>
                          <h3 className="product-name">{product.name}</h3>
                          <span className="product-id">Batch: {product.batch_id.slice(0, 12)}...</span>
                        </div>
                        <span className="status-badge info">{product.medicine_type}</span>
                      </div>
                      
                      <div className="qr-code-container">
                        <img
                          src={`${config.BACKEND_URL}${product.qr_code_path}`}
                          alt={`QR Code for ${product.name}`}
                          className="qr-image"
                        />
                      </div>

                      <div className="qr-details">
                        <div className="detail-row">
                          <span className="detail-label">Product ID:</span>
                          <span className="detail-value">{product.product_id}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Form:</span>
                          <span className="detail-value">{product.medicine_form}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Expiry:</span>
                          <span className="detail-value">{new Date(product.expiration_date).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/track/${product.batch_id}`)}
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '1rem' }}
                      >
                        <FaQrcode /> View Journey
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <FaQrcode className="empty-icon" />
                    <p>No products found</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConsumerDashboard;