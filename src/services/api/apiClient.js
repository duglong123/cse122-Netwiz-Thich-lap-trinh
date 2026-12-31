import { API_BASE_URL, API_TIMEOUT_MS } from './apiConfig.js';

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} status
   * @param {string} endpoint
   */
  constructor(message, status, endpoint) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.endpoint = endpoint;
  }
}

/**
 * @template T
 * @param {string} endpoint
 * @param {RequestInit} [init]
 * @returns {Promise<T>}
 */
async function request(endpoint, init = {}) {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...init,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError(
        `API request failed (${response.status} ${response.statusText})`,
        response.status,
        endpoint,
      );
    }

    if (response.status === 204) {
      return undefined;
    }

    const text = await response.text();
    if (!text) {
      return undefined;
    }

    try {
      return JSON.parse(text);
    } catch {
      throw new ApiError('Invalid JSON response from Mock API', response.status, endpoint);
    }
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request to Mock API timed out', 408, endpoint);
    }
    throw new ApiError(
      err instanceof Error ? err.message : 'Unable to connect to Mock API',
      0,
      endpoint,
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) =>
    request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body) =>
    request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (endpoint, body) =>
    request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};
