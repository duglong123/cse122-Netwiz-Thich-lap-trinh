import { bootPage } from '../../../../mpa/bootPage.js';
import { createSharedNoteViewLogic } from './SharedNoteView.logic.js';
import { mountSharedNoteViewUI } from './SharedNoteView.ui.js';

bootPage({
  routeId: 'shared-note',
  createLogic: createSharedNoteViewLogic,
  mountUI: mountSharedNoteViewUI,
});
