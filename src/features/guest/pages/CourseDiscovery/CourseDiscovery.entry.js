import { bootPage } from '../../../../mpa/bootPage.js';
import { createCourseDiscoveryLogic } from './CourseDiscovery.logic.js';
import { mountCourseDiscoveryUI } from './CourseDiscovery.ui.js';

bootPage({
  routeId: 'discovery',
  createLogic: createCourseDiscoveryLogic,
  mountUI: mountCourseDiscoveryUI,
});
