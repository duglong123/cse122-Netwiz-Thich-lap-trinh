import { bootPage } from '../../../../mpa/bootPage.js';
import { createNotFoundPageLogic } from './NotFoundPage.logic.js';
import { mountNotFoundPage } from './NotFoundPage.ui.js';

bootPage({ routeId: '404', createLogic: createNotFoundPageLogic, mountUI: mountNotFoundPage });
