import { bootPage } from '../../../../mpa/bootPage.js';
import { createProtocolFlashcardsLogic } from './ProtocolFlashcards.logic.js';
import { mountProtocolFlashcardsUI } from './ProtocolFlashcards.ui.js';

bootPage({
  routeId: 'protocol-flashcards',
  createLogic: createProtocolFlashcardsLogic,
  mountUI: mountProtocolFlashcardsUI,
});
