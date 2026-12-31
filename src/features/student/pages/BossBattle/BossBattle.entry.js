import { bootPage } from '../../../../mpa/bootPage.js';
import { createBossBattleLogic } from './BossBattle.logic.js';
import { mountBossBattleUI } from './BossBattle.ui.js';

bootPage({
  routeId: 'boss-battle',
  createLogic: createBossBattleLogic,
  mountUI: mountBossBattleUI,
});
