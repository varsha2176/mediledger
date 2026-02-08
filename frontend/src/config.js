// Configuration for development vs mobile testing

// ✅ Set this to true when testing on mobile/network
const USE_NETWORK_IP = true;

// ✅ Your PC's network IP address (Update this if your IP changes)
const NETWORK_IP = '192.168.0.2';

// Backend and Frontend ports
const BACKEND_PORT = 5000;
const FRONTEND_PORT = 3000;

// Build URLs based on configuration
const BACKEND_URL = USE_NETWORK_IP 
  ? `http://${NETWORK_IP}:${BACKEND_PORT}`
  : `http://localhost:${BACKEND_PORT}`;

const FRONTEND_URL = USE_NETWORK_IP
  ? `http://${NETWORK_IP}:${FRONTEND_PORT}`
  : `http://localhost:${FRONTEND_PORT}`;

export const config = {
  USE_NETWORK_IP,
  NETWORK_IP,
  BACKEND_PORT,
  FRONTEND_PORT,
  BACKEND_URL,
  FRONTEND_URL,
  API_BASE_URL: `${BACKEND_URL}/api`,
};

export default config;