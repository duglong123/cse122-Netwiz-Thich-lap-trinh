import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './LearningAnalytics.logic.js';
import { mountUI } from './LearningAnalytics.ui.js';

bootPage({
  routeId: 'analytics',
  createLogic,
  mountUI,
});
