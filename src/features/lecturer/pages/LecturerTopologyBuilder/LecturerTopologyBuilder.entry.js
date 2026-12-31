import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './LecturerTopologyBuilder.logic.js';
import { mountUI } from './LecturerTopologyBuilder.ui.js';

bootPage({ routeId: 'teacher-topology-builder', createLogic, mountUI });
