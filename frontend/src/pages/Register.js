import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI, publicAPI } from '../utils/api';
import config from '../config';
import { 
  FaShieldAlt, FaUser, FaEnvelope, FaLock, FaUserTag, FaEye, FaEyeSlash,
  FaIndustry, FaTruck, FaStore, FaUserCircle, FaCheckCircle
} from 'react-icons/fa';
import '../styles/Auth.css';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'manufacturer'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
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
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    // Check password strength
    if (name === 'password') {
      checkPasswordStrength(value);
    }
  };

  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  const getPasswordStrengthLabel = () => {
    if (passwordStrength === 0) return { label: '', color: '' };
    if (passwordStrength <= 2) return { label: 'Weak', color: '#EF4444' };
    if (passwordStrength === 3) return { label: 'Medium', color: '#F59E0B' };
    return { label: 'Strong', color: '#22C55E' };
  };

  const getRoleIcon = () => {
    const icons = {
      manufacturer: <FaIndustry className="role-icon" />,
      distributor: <FaTruck className="role-icon" />,
      pharmacy: <FaStore className="role-icon" />,
      consumer: <FaUserCircle className="role-icon" />
    };
    return icons[formData.role] || <FaUser className="role-icon" />;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      await authAPI.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      // Show success message
      alert('✅ Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      console.error('Registration error:', err);
      
      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED') {
        setError(`Cannot connect to backend server at ${config.API_BASE_URL}. Please ensure the server is running.`);
      } else if (err.response?.status === 400) {
        setError('User already exists with this email.');
      } else {
        setError(err.response?.data?.error || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const strengthInfo = getPasswordStrengthLabel();

  return (
    <div className="auth-container fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo glow-on-hover">
            <FaShieldAlt />
          </div>
          <h1>Join MediLedger</h1>
          <p>Create your secure account</p>
          
          {/* Backend Status Indicator */}
          {backendStatus && (
            <div className={`status-indicator ${backendStatus}`}>
              <span className="status-dot"></span>
              Backend: {backendStatus === 'online' ? 'Online' : 'Offline'} ({config.API_BASE_URL})
            </div>
          )}
          
          {/* Secure Badge */}
          <div className="secure-badge">
            <FaLock style={{ fontSize: '10px' }} />
            <span>Blockchain-secured registration</span>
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
              <FaUser className="input-icon" />
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="johndoe"
              required
              className="input-with-icon"
            />
          </div>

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
                minLength="6"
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
            {/* Password Strength Indicator */}
            {formData.password && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div 
                    className="strength-fill" 
                    style={{ 
                      width: `${(passwordStrength / 5) * 100}%`,
                      background: strengthInfo.color 
                    }}
                  ></div>
                </div>
                <span style={{ color: strengthInfo.color, fontSize: '12px', fontWeight: '500' }}>
                  {strengthInfo.label}
                </span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>
              <FaLock className="input-icon" />
              Confirm Password
            </label>
            <div className="password-input-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="input-with-icon"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {formData.confirmPassword && formData.password === formData.confirmPassword && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginTop: '0.5rem', color: 'var(--success)', fontSize: '12px' }}>
                <FaCheckCircle />
                <span>Passwords match</span>
              </div>
            )}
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
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login" className="link-hover">Login here</Link></p>
          <Link to="/" className="back-link">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;