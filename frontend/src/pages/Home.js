import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShieldAlt, FaIndustry, FaTruck, FaStore, FaMobileAlt } from 'react-icons/fa';
import '../styles/Home.css';

function Home({ user, onLogout }) {
  const navigate = useNavigate();

  const handleDashboardClick = () => {
    if (user) {
      switch (user.role) {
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
    }
  };

  return (
    <div className="home-container">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-brand">
          <FaShieldAlt className="brand-icon" />
          <span>MediLedger</span>
        </div>
        <div className="nav-links">
          {user ? (
            <>
              <button onClick={handleDashboardClick} className="nav-btn primary">
                Dashboard
              </button>
              <button onClick={onLogout} className="nav-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn">Login</Link>
              <Link to="/register" className="nav-btn primary">Get Started</Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Securing Pharmaceutical Supply Chains with <span className="gradient-text">Blockchain</span>
          </h1>
          <p className="hero-subtitle">
            Eliminate counterfeit drugs and ensure transparency from manufacturer to consumer. 
            Track every medicine's journey with tamper-proof blockchain technology.
          </p>
          <div className="cta-buttons">
            {user ? (
              <button onClick={handleDashboardClick} className="cta-btn primary">
                Go to Dashboard
              </button>
            ) : (
              <>
                <Link to="/register" className="cta-btn primary">Get Started</Link>
                <Link to="/login" className="cta-btn secondary">Sign In</Link>
              </>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon blue">
              <FaIndustry />
            </div>
            <h3>Manufacturers</h3>
            <p>
              Create unique QR codes for each product and record comprehensive details 
              on the blockchain. Track your products throughout the entire supply chain.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon purple">
              <FaTruck />
            </div>
            <h3>Distributors</h3>
            <p>
              Update real-time transit status, monitor temperature and humidity conditions, 
              and maintain complete transparency during transportation.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon green">
              <FaStore />
            </div>
            <h3>Pharmacies</h3>
            <p>
              Verify product authenticity, receive expiry alerts, and ensure only genuine 
              medicines reach your shelves with blockchain verification.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon orange">
              <FaMobileAlt />
            </div>
            <h3>Consumers</h3>
            <p>
              Scan QR codes to view complete product journey, verify authenticity, 
              and access detailed information about composition and usage.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <p>© 2025 MediLedger. Powered by Blockchain Technology.</p>
      </footer>
    </div>
  );
}

export default Home;