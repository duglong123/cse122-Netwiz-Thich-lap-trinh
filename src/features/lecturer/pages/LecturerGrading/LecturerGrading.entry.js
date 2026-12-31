import { bootPage } from '../../../../mpa/bootPage.js';
import * as geometry from '../../../../domain/topologyGraph.js';
import { createLogic } from './LecturerGrading.logic.js';
import { mountUI } from './LecturerGrading.ui.js';

bootPage({
  routeId: 'teacher-grading',
  createLogic,
  mountUI: (root, actions) => mountUI(root, actions, geometry),
});
