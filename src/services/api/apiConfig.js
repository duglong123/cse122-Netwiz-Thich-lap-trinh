export const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export const API_TIMEOUT_MS = 5000;

export const API_ENDPOINTS = {
  users: '/users',
  topologies: '/topologies',
  protocols: '/protocols',
  devices: '/devices',
  hero: '/hero',
  courses: '/courses',
  questions: '/questions',
  inventoryCatalog: '/inventoryCatalog',
  notes: '/notes',
  classrooms: '/classrooms',
  proposals: '/proposals',
  moderationLogs: '/moderationLogs',
  wrongAnswers: '/wrongAnswers',
  studentHistory: '/studentHistory',
  meta: '/meta',
};
