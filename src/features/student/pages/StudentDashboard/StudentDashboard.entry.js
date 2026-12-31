import { bootPage } from '../../../../mpa/bootPage.js';
import { createStudentDashboardLogic } from './StudentDashboard.logic.js';
import { mountStudentDashboardUI } from './StudentDashboard.ui.js';

bootPage({
  routeId: 'student-dashboard',
  createLogic: createStudentDashboardLogic,
  mountUI: mountStudentDashboardUI,
});
