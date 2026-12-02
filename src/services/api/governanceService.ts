import { ChangeProposal, ModerationLogEntry } from '../../types';
import { apiClient } from './apiClient';
import { API_ENDPOINTS } from './apiConfig';

export const governanceService = {
  getProposals: () => apiClient.get<ChangeProposal[]>(API_ENDPOINTS.proposals),
  createProposal: (proposal: ChangeProposal) =>
    apiClient.post<ChangeProposal>(API_ENDPOINTS.proposals, proposal),
  updateProposal: (proposalId: string, proposal: ChangeProposal) =>
    apiClient.put<ChangeProposal>(`${API_ENDPOINTS.proposals}/${proposalId}`, proposal),

  getModerationLogs: () => apiClient.get<ModerationLogEntry[]>(API_ENDPOINTS.moderationLogs),
  createModerationLog: (entry: ModerationLogEntry) =>
    apiClient.post<ModerationLogEntry>(API_ENDPOINTS.moderationLogs, entry),
};
