import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { publicAPI } from '../utils/api';
import config from '../config';
import { 
  FaShieldAlt, 
  FaIndustry, 
  FaTruck, 
  FaStore, 
  FaCheckCircle, 
  FaTimesCircle,
  FaBoxOpen,
  FaPills,
  FaExclamationTriangle
} from 'react-icons/fa';
import '../styles/TrackProduct.css';

function TrackProduct() {
  const { batchId } = useParams();
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProductDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId]);

  const fetchProductDetails = async () => {
    try {
      const response = await publicAPI.trackProduct(batchId);
      setProductData(response.data);
      setLoading(false);
    } catch (err) {
      setError('Product not found or invalid QR code');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="track-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading product information...</p>
        </div>
      </div>
    );
  }

  if (error || !productData) {
    return (
      <div className="track-container">
        <div className="error-card">
          <FaTimesCircle className="error-icon" />
          <h2>Product Not Found</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const { product, manufacturer, tracking, blockchainHistory } = productData;
  const isExpired = new Date(product.expiration_date) < new Date();
  const isNearExpiry = new Date(product.expiration_date) - new Date() < 30 * 24 * 60 * 60 * 1000;

  return (
    <div className="track-container">
      <div className="track-wrapper">
        {/* Header */}
        <div className="track-header">
          <div className="header-icon">
            <FaShieldAlt />
          </div>
          <h1>Product Authentication</h1>
          <p className="batch-id">Batch ID: {product.batch_id}</p>
        </div>

        {/* Verification Status */}
        <div className="verification-card">
          <div className="verification-status success">
            <FaCheckCircle className="status-icon" />
            <div>
              <h3>Authentic Product</h3>
              <p>This product is verified on the blockchain</p>
            </div>
          </div>
        </div>

        {/* Expiry Warning */}
        {(isExpired || isNearExpiry) && (
          <div className={`alert-card ${isExpired ? 'danger' : 'warning'}`}>
            <FaExclamationTriangle className="alert-icon" />
            <div>
              <h4>{isExpired ? 'EXPIRED PRODUCT' : 'NEAR EXPIRY'}</h4>
              <p>
                {isExpired 
                  ? 'This product has expired. Do not use.' 
                  : 'This product will expire soon. Use before expiry date.'}
              </p>
            </div>
          </div>
        )}

        {/* Product Information */}
        <div className="info-section">
          <h2><FaPills /> Product Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Product Name</span>
              <span className="info-value">{product.name}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Product ID</span>
              <span className="info-value">{product.product_id}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Medicine Type</span>
              <span className="info-value">{product.medicine_type}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Medicine Form</span>
              <span className="info-value">{product.medicine_form}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Manufacturing Date</span>
              <span className="info-value">
                {new Date(product.manufacturing_date).toLocaleDateString()}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Expiration Date</span>
              <span className={`info-value ${isExpired ? 'expired' : isNearExpiry ? 'warning' : ''}`}>
                {new Date(product.expiration_date).toLocaleDateString()}
              </span>
            </div>
          </div>

          {product.description && (
            <div className="description-box">
              <h4>Description</h4>
              <p>{product.description}</p>
            </div>
          )}

          {product.dosage && (
            <div className="description-box">
              <h4>Dosage</h4>
              <p>{product.dosage}</p>
            </div>
          )}

          {product.side_effects && (
            <div className="description-box">
              <h4>Potential Side Effects</h4>
              <p>{product.side_effects}</p>
            </div>
          )}
        </div>

        {/* Supply Chain Journey */}
        <div className="journey-section">
          <h2><FaTruck /> Supply Chain Journey</h2>
          
          <div className="timeline">
            {/* Manufacturer */}
            <div className="timeline-item">
              <div className="timeline-icon manufacturer">
                <FaIndustry />
              </div>
              <div className="timeline-content">
                <h3>Manufacturer</h3>
                <p className="company-name">{manufacturer?.username || 'Unknown'}</p>
                <p className="company-email">{manufacturer?.email || ''}</p>
                <p className="timeline-date">
                  {new Date(product.manufacturing_date).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Distribution */}
            {tracking && tracking.length > 0 && (
              <div className="timeline-item">
                <div className="timeline-icon distributor">
                  <FaTruck />
                </div>
                <div className="timeline-content">
                  <h3>Distribution</h3>
                  {tracking.map((track, index) => (
                    <div key={index} className="tracking-entry">
                      <div className="tracking-status">
                        <span className="status-badge info">{track.tracking_status}</span>
                        {track.current_location && (
                          <span className="location">{track.current_location}</span>
                        )}
                      </div>
                      {(track.temperature || track.humidity) && (
                        <div className="conditions">
                          {track.temperature && <span>Temp: {track.temperature}°C</span>}
                          {track.humidity && <span>Humidity: {track.humidity}%</span>}
                        </div>
                      )}
                      {track.updated_by_name && (
                        <p className="updated-by">Updated by: {track.updated_by_name}</p>
                      )}
                      <p className="timeline-date">
                        {new Date(track.updated_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pharmacy */}
            <div className="timeline-item">
              <div className="timeline-icon pharmacy">
                <FaStore />
              </div>
              <div className="timeline-content">
                <h3>Pharmacy</h3>
                <p>Available at registered pharmacies</p>
              </div>
            </div>
          </div>
        </div>

        {/* Blockchain Verification */}
        {blockchainHistory && blockchainHistory.length > 0 && (
          <div className="blockchain-section">
            <h2><FaShieldAlt /> Blockchain Verification</h2>
            <div className="blockchain-stats">
              <div className="stat-card">
                <div className="stat-number">{blockchainHistory.length}</div>
                <div className="stat-label">Verified Transactions</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <FaCheckCircle />
                </div>
                <div className="stat-label">Blockchain Verified</div>
              </div>
            </div>
          </div>
        )}

        {/* QR Code Display */}
        <div className="qr-section">
          <h2><FaBoxOpen /> Product QR Code</h2>
          <div className="qr-display">
            <img
              src={`${config.BACKEND_URL}${product.qr_code_path}`}
              alt="Product QR Code"
              className="qr-code-img"
            />
            <p>Share this QR code to verify product authenticity</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TrackProduct;