import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './UserManagement.logic.js';
import { mountUI } from './UserManagement.ui.js';

bootPage({ routeId: 'admin-user-management', createLogic, mountUI });
