import { bootPage } from '../../../../mpa/bootPage.js';
import { createPacketSimulationLogic } from './PacketSimulation.logic.js';
import { mountPacketSimulationUI } from './PacketSimulation.ui.js';

bootPage({
  routeId: 'packet-sim',
  createLogic: createPacketSimulationLogic,
  mountUI: mountPacketSimulationUI,
});
