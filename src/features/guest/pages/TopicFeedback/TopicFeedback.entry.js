import { bootPage } from '../../../../mpa/bootPage.js';
import { createTopicFeedbackLogic } from './TopicFeedback.logic.js';
import { mountTopicFeedbackUI } from './TopicFeedback.ui.js';

bootPage({
  routeId: 'topic-feedback',
  createLogic: createTopicFeedbackLogic,
  mountUI: mountTopicFeedbackUI,
});
