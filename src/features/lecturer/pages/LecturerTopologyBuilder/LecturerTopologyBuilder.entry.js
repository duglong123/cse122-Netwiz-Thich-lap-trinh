import { bootPage } from '../../../../mpa/bootPage.js';
import * as geometry from '../../../../domain/topologyGraph.js';
import { createLogic } from './LecturerTopologyBuilder.logic.js';
import { mountUI } from './LecturerTopologyBuilder.ui.js';

bootPage({
  routeId: 'teacher-topology-builder',
  createLogic,
  mountUI: (root, actions) => mountUI(root, actions, geometry),
});
