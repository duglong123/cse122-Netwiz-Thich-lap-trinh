import { apiClient } from './apiClient.js';
import { API_ENDPOINTS } from './apiConfig.js';

export const deviceService = {
  createTopology: data => apiClient.post(API_ENDPOINTS.topologies, data),
  updateTopology: (id, data) => apiClient.patch(API_ENDPOINTS.topologies + '/' + encodeURIComponent(id), data),
  deleteTopology: id => apiClient.delete(API_ENDPOINTS.topologies + '/' + encodeURIComponent(id)),
  getTopologies: () => apiClient.get(API_ENDPOINTS.topologies),
  getProtocols: () => apiClient.get(API_ENDPOINTS.protocols),
  createProtocol: data => apiClient.post(API_ENDPOINTS.protocols, data),
  updateProtocol: (id, data) => apiClient.patch(API_ENDPOINTS.protocols + '/' + encodeURIComponent(id), data),
  deleteProtocol: id => apiClient.delete(API_ENDPOINTS.protocols + '/' + encodeURIComponent(id)),
  getDevices: () => apiClient.get(API_ENDPOINTS.devices),
  createDevice: (device) => apiClient.post(API_ENDPOINTS.devices, device),
  updateDevice: (id, device) => apiClient.patch(`${API_ENDPOINTS.devices}/${encodeURIComponent(id)}`, device),
};
