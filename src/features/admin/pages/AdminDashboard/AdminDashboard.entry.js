import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './AdminDashboard.logic.js';
import { mountUI } from './AdminDashboard.ui.js';

bootPage({ routeId: 'admin-dashboard', createLogic, mountUI });
