import { bootPage } from '../../../../mpa/bootPage.js';
import { createPacketPreviewLogic } from './PacketPreview.logic.js';
import { mountPacketPreviewUI } from './PacketPreview.ui.js';

bootPage({
  routeId: 'packet-preview',
  createLogic: createPacketPreviewLogic,
  mountUI: mountPacketPreviewUI,
});
