import { bootPage } from '../../../../mpa/bootPage.js';
import { createLoginPageLogic } from './LoginPage.logic.js';
import { mountLoginPageUI } from './LoginPage.ui.js';

bootPage({
  routeId: 'login',
  createLogic: createLoginPageLogic,
  mountUI: mountLoginPageUI,
});
