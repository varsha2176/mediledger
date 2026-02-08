import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI, publicAPI } from '../utils/api';
import config from '../config';
import { 
  FaShieldAlt, FaEnvelope, FaLock, FaUserTag, FaEye, FaEyeSlash,
  FaIndustry, FaTruck, FaStore, FaUser
} from 'react-icons/fa';
import '../styles/Auth.css';

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'manufacturer'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [backendStatus, setBackendStatus] = useState(null);

  // Check backend health on component mount
  React.useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      await publicAPI.healthCheck();
      setBackendStatus('online');
    } catch (err) {
      setBackendStatus('offline');
      setError(`Backend is not reachable at ${config.API_BASE_URL}. Please check if the server is running.`);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getRoleIcon = () => {
    const icons = {
      manufacturer: <FaIndustry className="role-icon" />,
      distributor: <FaTruck className="role-icon" />,
      pharmacy: <FaStore className="role-icon" />,
      consumer: <FaUser className="role-icon" />
    };
    return icons[formData.role] || <FaUser className="role-icon" />;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(formData);
      onLogin(response.data.user, response.data.token);
      
      // Navigate based on role
      switch (response.data.user.role) {
        case 'manufacturer':
          navigate('/manufacturer');
          break;
        case 'distributor':
          navigate('/distributor');
          break;
        case 'pharmacy':
          navigate('/pharmacy');
          break;
        case 'consumer':
          navigate('/consumer');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      console.error('Login error:', err);
      
      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED') {
        setError(`Cannot connect to backend server at ${config.API_BASE_URL}. Please ensure the server is running.`);
      } else if (err.response?.status === 401) {
        setError('Invalid email, password, or role. Please check your credentials.');
      } else {
        setError(err.response?.data?.error || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo glow-on-hover">
            <FaShieldAlt />
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to MediLedger</p>
          
          {/* Backend Status Indicator */}
          {backendStatus && (
            <div className={`status-indicator ${backendStatus}`}>
              <span className="status-dot"></span>
              Backend: {backendStatus === 'online' ? 'Online' : 'Offline'} ({config.API_BASE_URL})
            </div>
          )}
          
          {/* Secure Login Badge */}
          <div className="secure-badge">
            <FaLock style={{ fontSize: '10px' }} />
            <span>Secure blockchain-verified login</span>
          </div>
        </div>

        {error && (
          <div className="error-message slide-in">
            {error}
            {backendStatus === 'offline' && (
              <div className="troubleshooting">
                <strong>Troubleshooting:</strong>
                <ul>
                  <li>Check if backend is running on port 5000</li>
                  <li>Verify Windows Firewall allows port 5000</li>
                  <li>Confirm your PC's IP is {config.NETWORK_IP}</li>
                  <li>Ensure both devices are on the same WiFi</li>
                </ul>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>
              <FaEnvelope className="input-icon" />
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              required
              className="input-with-icon"
            />
          </div>

          <div className="form-group">
            <label>
              <FaLock className="input-icon" />
              Password
            </label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="input-with-icon"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>
              <FaUserTag className="input-icon" />
              Role
            </label>
            <div className="role-select-wrapper">
              {getRoleIcon()}
              <select name="role" value={formData.role} onChange={handleChange}>
                <option value="manufacturer">Manufacturer</option>
                <option value="distributor">Distributor</option>
                <option value="pharmacy">Pharmacy</option>
                <option value="consumer">Consumer</option>
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            className={`submit-btn ${loading ? 'loading' : ''}`}
            disabled={loading || backendStatus === 'offline'}
          >
            {loading ? (
              <>
                <span className="spinner-small"></span>
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/register" className="link-hover">Register here</Link></p>
          <Link to="/" className="back-link">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;