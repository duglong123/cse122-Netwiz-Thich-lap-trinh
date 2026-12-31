import { bootPage } from '../../../../mpa/bootPage.js';
import { createRegisterPageLogic } from './RegisterPage.logic.js';
import { mountRegisterPageUI } from './RegisterPage.ui.js';

bootPage({
  routeId: 'register',
  createLogic: createRegisterPageLogic,
  mountUI: mountRegisterPageUI,
});
