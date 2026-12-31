import { bootPage } from '../../../../mpa/bootPage.js';
import { createForbiddenPageLogic } from './ForbiddenPage.logic.js';
import { mountForbiddenPage } from './ForbiddenPage.ui.js';

bootPage({ routeId: '403', createLogic: createForbiddenPageLogic, mountUI: mountForbiddenPage });
