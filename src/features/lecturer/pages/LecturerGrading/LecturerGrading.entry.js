import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './LecturerGrading.logic.js';
import { mountUI } from './LecturerGrading.ui.js';

bootPage({ routeId: 'teacher-grading', createLogic, mountUI });
