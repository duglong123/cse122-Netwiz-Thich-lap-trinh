import { bootPage } from '../../../../mpa/bootPage.js';
import { createLandingPageLogic } from './LandingPage.logic.js';
import { mountLandingPageUI } from './LandingPage.ui.js';

bootPage({
  routeId: 'landing',
  createLogic: createLandingPageLogic,
  mountUI: mountLandingPageUI,
});
