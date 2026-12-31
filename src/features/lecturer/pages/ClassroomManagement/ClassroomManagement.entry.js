import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './ClassroomManagement.logic.js';
import { mountUI } from './ClassroomManagement.ui.js';

bootPage({
  routeId: 'classrooms',
  createLogic,
  mountUI,
});
