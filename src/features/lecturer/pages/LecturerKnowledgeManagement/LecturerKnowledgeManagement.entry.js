import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './LecturerKnowledgeManagement.logic.js';
import { mountUI } from './LecturerKnowledgeManagement.ui.js';

bootPage({
  routeId: 'knowledge',
  createLogic,
  mountUI,
});
