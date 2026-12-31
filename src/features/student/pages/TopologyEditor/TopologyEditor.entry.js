import * as geometry from '../../../../domain/topologyGraph.js';
import { bootPage } from '../../../../mpa/bootPage.js';
import { createTopologyEditorLogic } from './TopologyEditor.logic.js';
import { mountTopologyEditorUI } from './TopologyEditor.ui.js';

bootPage({
  routeId: 'topology-editor',
  createLogic: createTopologyEditorLogic,
  mountUI: (rootEl, actions) => mountTopologyEditorUI(rootEl, actions, geometry),
});
