import { apiClient } from './apiClient';
import { API_ENDPOINTS } from './apiConfig';

export const deviceService = {
  getDevices: () => apiClient.get(API_ENDPOINTS.devices),
  createDevice: (device) => apiClient.post(API_ENDPOINTS.devices, device),
};
