import { apiClient } from './apiClient.js';
import { API_ENDPOINTS } from './apiConfig.js';

export const deviceService = {
  getDevices: () => apiClient.get(API_ENDPOINTS.devices),
  createDevice: (device) => apiClient.post(API_ENDPOINTS.devices, device),
  updateDevice: (id, device) => apiClient.patch(`${API_ENDPOINTS.devices}/${encodeURIComponent(id)}`, device),
};
