import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './LecturerExerciseBuild.logic.js';
import { mountUI } from './LecturerExerciseBuild.ui.js';

bootPage({
  routeId: 'teacher-exercise-build',
  createLogic,
  mountUI,
});
