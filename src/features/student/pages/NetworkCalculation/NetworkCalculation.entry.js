import { bootPage } from '../../../../mpa/bootPage.js';
import { createNetworkCalculationLogic } from './NetworkCalculation.logic.js';
import { mountNetworkCalculationUI } from './NetworkCalculation.ui.js';

bootPage({
  routeId: 'network-calc',
  createLogic: createNetworkCalculationLogic,
  mountUI: mountNetworkCalculationUI,
});
