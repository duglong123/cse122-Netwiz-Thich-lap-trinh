import { bootPage } from '../../../../mpa/bootPage.js';
import { createLogic } from './DeviceConfiguration.logic.js';
import { mountUI } from './DeviceConfiguration.ui.js';

bootPage({ routeId: 'admin-device-config', createLogic, mountUI });
