import { bootPage } from '../../../../mpa/bootPage.js';
import { createCoursePreviewLogic } from './CoursePreview.logic.js';
import { mountCoursePreviewUI } from './CoursePreview.ui.js';

bootPage({
  routeId: 'course-preview',
  createLogic: createCoursePreviewLogic,
  mountUI: mountCoursePreviewUI,
});
