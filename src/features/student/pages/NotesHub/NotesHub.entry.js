import { bootPage } from '../../../../mpa/bootPage.js';
import { createNotesHubLogic } from './NotesHub.logic.js';
import { mountNotesHubUI } from './NotesHub.ui.js';

bootPage({
  routeId: 'notes',
  createLogic: createNotesHubLogic,
  mountUI: mountNotesHubUI,
});
