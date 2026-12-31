import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './LecturerDashboard.logic.js';
import { mountUI } from './LecturerDashboard.ui.js';

bootPage({
  routeId: 'lecturer-dashboard',
  createLogic,
  mountUI,
});
