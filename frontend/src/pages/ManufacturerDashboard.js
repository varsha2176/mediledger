import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { manufacturerAPI, publicAPI } from '../utils/api';
import { 
  FaShieldAlt, FaPlus, FaQrcode, FaSignOutAlt, 
  FaBoxes, FaIndustry, FaCalendarAlt 
} from 'react-icons/fa';
import '../styles/Dashboard.css';

function ManufacturerDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [medicineOptions, setMedicineOptions] = useState({ types: [], forms: [] });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    product_id: '',
    description: '',
    medicine_type: '',
    medicine_form: '',
    expiration_date: '',
    manufacturing_date: '',
    dosage: '',
    side_effects: ''
  });

  useEffect(() => {
    fetchProducts();
    fetchMedicineOptions();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await manufacturerAPI.getProducts();
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const fetchMedicineOptions = async () => {
    try {
      const response = await publicAPI.getMedicineOptions();
      setMedicineOptions(response.data);
    } catch (error) {
      console.error('Failed to fetch medicine options:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await manufacturerAPI.addProduct(formData);
      alert('Product added successfully!');
      setFormData({
        name: '',
        product_id: '',
        description: '',
        medicine_type: '',
        medicine_form: '',
        expiration_date: '',
        manufacturing_date: '',
        dosage: '',
        side_effects: ''
      });
      setShowForm(false);
      fetchProducts();
    } catch (error) {
      alert('Failed to add product: ' + (error.response?.data?.error || 'Unknown error'));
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
            <FaIndustry />
            <span>Products</span>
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
          <h1>Manufacturer Dashboard</h1>
          <p>Manage and track pharmaceutical products</p>
        </div>

        <div className="dashboard-content">
          {/* KPI Cards */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Total Products</div>
              <div className="kpi-value">{products.length}</div>
              <div className="kpi-change">Active batches</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Active Batches</div>
              <div className="kpi-value">{products.length}</div>
              <div className="kpi-change">In circulation</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Expiring Soon</div>
              <div className="kpi-value">
                {products.filter(p => {
                  const daysUntilExpiry = Math.ceil((new Date(p.expiration_date) - new Date()) / (1000 * 60 * 60 * 24));
                  return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
                }).length}
              </div>
              <div className="kpi-change">Within 30 days</div>
            </div>
          </div>

          {/* Add Product Section */}
          <div className="section-card">
            <div className="section-header">
              <h2 className="section-title">
                <FaBoxes />
                Products
              </h2>
              <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
                <FaPlus /> Add New Product
              </button>
            </div>

            {/* Products Grid */}
            <div className="products-grid">
              {products.map(product => (
                <div key={product.id} className="product-card">
                  <div className="product-header">
                    <div>
                      <h3 className="product-name">{product.name}</h3>
                      <span className="product-id">ID: {product.product_id}</span>
                    </div>
                    <span className="status-badge info">{product.medicine_type}</span>
                  </div>
                  
                  <div className="qr-code-container">
                    <img
                      src={`http://localhost:5000${product.qr_code_path}`}
                      alt="QR Code"
                      className="qr-code"
                    />
                  </div>

                  <div className="product-details">
                    <div className="detail-row">
                      <span className="label">Batch:</span>
                      <span className="value">{product.batch_id.slice(0, 8)}...</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Form:</span>
                      <span className="value">{product.medicine_form}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Manufactured:</span>
                      <span className="value">{new Date(product.manufacturing_date).toLocaleDateString()}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Expires:</span>
                      <span className="value">{new Date(product.expiration_date).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/track/${product.batch_id}`)}
                    className="btn btn-secondary"
                    style={{ width: '100%', marginTop: '1rem' }}
                  >
                    <FaQrcode /> View Tracking
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Product Modal */}
      {showForm && (
        <div className="form-modal" onClick={() => setShowForm(false)}>
          <div className="form-card" onClick={(e) => e.stopPropagation()}>
            <h2>Add New Product</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Paracetamol"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Product ID *</label>
                  <input
                    type="text"
                    name="product_id"
                    value={formData.product_id}
                    onChange={handleChange}
                    placeholder="e.g., MED-001"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Medicine Type *</label>
                  <select
                    name="medicine_type"
                    value={formData.medicine_type}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Type</option>
                    {medicineOptions.types.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Medicine Form *</label>
                  <select
                    name="medicine_form"
                    value={formData.medicine_form}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Form</option>
                    {medicineOptions.forms.map(form => (
                      <option key={form} value={form}>{form}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label><FaCalendarAlt /> Manufacturing Date *</label>
                  <input
                    type="date"
                    name="manufacturing_date"
                    value={formData.manufacturing_date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label><FaCalendarAlt /> Expiration Date *</label>
                  <input
                    type="date"
                    name="expiration_date"
                    value={formData.expiration_date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Dosage</label>
                <input
                  type="text"
                  name="dosage"
                  value={formData.dosage}
                  onChange={handleChange}
                  placeholder="e.g., 500mg, 2 tablets daily"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Product details..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Side Effects</label>
                <textarea
                  name="side_effects"
                  value={formData.side_effects}
                  onChange={handleChange}
                  placeholder="List potential side effects..."
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManufacturerDashboard;