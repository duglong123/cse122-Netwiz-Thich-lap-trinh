import { bootPage } from '../../../../mpa/bootPage.js';
import { createLearningInterfaceLogic } from './LearningInterface.logic.js';
import { mountLearningInterfaceUI } from './LearningInterface.ui.js';

bootPage({
  routeId: 'learning',
  createLogic: createLearningInterfaceLogic,
  mountUI: mountLearningInterfaceUI,
});
