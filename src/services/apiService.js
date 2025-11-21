import { getEndpointUrl } from '../constants/api';

class ApiService {
  async request(url, options = {}) {
    const fullUrl = getEndpointUrl(url);
    
    // Log the final URL being called (after getEndpointUrl processing)
    console.log('[ApiService] Request URL:', fullUrl);
    console.log('[ApiService] Request Method:', options.method || 'GET');
    
    const config = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (options.body && typeof options.body === 'object') {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(fullUrl, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async get(url, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const fullUrl = queryString ? `${url}?${queryString}` : url;
    
    // Log the full API URL
    console.log('[ApiService] Full API URL:', fullUrl);
    console.log('[ApiService] Query Parameters:', params);
    
    return this.request(fullUrl, { method: 'GET' });
  }

  async post(url, body, options = {}) {
    return this.request(url, { method: 'POST', body, ...options });
  }

  async put(url, body, options = {}) {
    return this.request(url, { method: 'PUT', body, ...options });
  }

  async delete(url, options = {}) {
    return this.request(url, { method: 'DELETE', ...options });
  }
}

export default new ApiService();

