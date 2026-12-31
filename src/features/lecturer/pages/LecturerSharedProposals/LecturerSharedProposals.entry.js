import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './LecturerSharedProposals.logic.js';
import { mountUI } from './LecturerSharedProposals.ui.js';

bootPage({
  routeId: 'proposals',
  createLogic,
  mountUI,
});
