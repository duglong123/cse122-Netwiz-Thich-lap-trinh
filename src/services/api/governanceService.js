import { apiClient } from './apiClient.js';
import { API_ENDPOINTS } from './apiConfig.js';

export const governanceService = {
  getProposals: () => apiClient.get(API_ENDPOINTS.proposals),
  createProposal: (proposal) => apiClient.post(API_ENDPOINTS.proposals, proposal),
  updateProposal: (proposalId, proposal) =>
    apiClient.put(`${API_ENDPOINTS.proposals}/${proposalId}`, proposal),

  getModerationLogs: () => apiClient.get(API_ENDPOINTS.moderationLogs),
  createModerationLog: (entry) => apiClient.post(API_ENDPOINTS.moderationLogs, entry),
};
