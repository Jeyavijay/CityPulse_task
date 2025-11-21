// Environment configurations for API endpoints
const ENVIRONMENTS = {
  dev: {
    baseUrl: 'https://app.ticketmaster.com/discovery/v2',
    ticketmasterApiKey: 'QGN4gG0Uio5EuLy4l1ta6DYXvu2Gk3bh',
  },
  uat: {
    baseUrl: 'https://app.ticketmaster.com/discovery/v2',
    ticketmasterApiKey: 'QGN4gG0Uio5EuLy4l1ta6DYXvu2Gk3bh',
  },
  prod: {
    baseUrl: 'https://app.ticketmaster.com/discovery/v2',
    ticketmasterApiKey: 'QGN4gG0Uio5EuLy4l1ta6DYXvu2Gk3bh',
  },
};

// Get current environment (default to dev)
const getCurrentEnv = () => {
  return process.env.ENV || 'dev';
};

// Get endpoint URL
export const getEndpointUrl = (endpoint) => {
  const env = getCurrentEnv();
  const config = ENVIRONMENTS[env];
  const base = endpoint.startsWith('http') ? '' : config.baseUrl;
  return `${base}${endpoint}`;
};

// Ticketmaster Discovery API endpoint
export const TICKETMASTER_DISCOVERY = '/events.json';

// Export environment config
export const getApiKey = () => {
  const env = getCurrentEnv();
  return ENVIRONMENTS[env].ticketmasterApiKey;
};

export default ENVIRONMENTS;

