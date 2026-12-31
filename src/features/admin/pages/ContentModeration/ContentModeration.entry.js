import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './ContentModeration.logic.js';
import { mountUI } from './ContentModeration.ui.js';

bootPage({ routeId: 'moderation', createLogic, mountUI });
