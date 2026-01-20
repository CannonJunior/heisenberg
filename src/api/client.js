/**
 * API Client
 * HTTP client for Heisenberg backend API
 */

const API_BASE_URL = 'http://localhost:8001/api';

/**
 * Make API request with error handling
 * @param {string} endpoint - API endpoint
 * @param {object} options - Fetch options
 * @returns {Promise<any>} Response data
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

/**
 * Earnings API methods
 */
export const earningsApi = {
  /**
   * Get all earnings with optional filters
   * @param {object} params - Query parameters
   * @returns {Promise<Array>} Earnings list
   */
  async getAll(params = {}) {
    const query = new URLSearchParams();

    if (params.startDate) query.set('start_date', params.startDate);
    if (params.endDate) query.set('end_date', params.endDate);
    if (params.symbol) query.set('symbol', params.symbol);
    if (params.timing) query.set('timing', params.timing);

    const queryString = query.toString();
    const endpoint = `/earnings${queryString ? `?${queryString}` : ''}`;

    return request(endpoint);
  },

  /**
   * Get earnings by ID
   * @param {number} id - Earnings ID
   * @returns {Promise<object>} Earnings entry
   */
  async getById(id) {
    return request(`/earnings/${id}`);
  },

  /**
   * Get earnings by symbol
   * @param {string} symbol - Stock symbol
   * @returns {Promise<Array>} Earnings list
   */
  async getBySymbol(symbol) {
    return request(`/earnings/symbol/${symbol}`);
  },

  /**
   * Get all dates with earnings
   * @returns {Promise<Array>} List of dates
   */
  async getDates() {
    return request('/earnings/dates');
  },

  /**
   * Create new earnings entry
   * @param {object} data - Earnings data
   * @returns {Promise<object>} Created earnings
   */
  async create(data) {
    return request('/earnings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Create multiple earnings entries
   * @param {Array} data - List of earnings data
   * @returns {Promise<Array>} Created earnings
   */
  async bulkCreate(data) {
    return request('/earnings/bulk', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update earnings entry
   * @param {number} id - Earnings ID
   * @param {object} data - Update data
   * @returns {Promise<object>} Updated earnings
   */
  async update(id, data) {
    return request(`/earnings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete earnings entry
   * @param {number} id - Earnings ID
   * @returns {Promise<null>}
   */
  async delete(id) {
    return request(`/earnings/${id}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Health check
 * @returns {Promise<object>} Health status
 */
export async function healthCheck() {
  return request('/health');
}
