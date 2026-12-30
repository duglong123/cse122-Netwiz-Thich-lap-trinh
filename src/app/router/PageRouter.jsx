import React from 'react';
import { useApp } from '../../store/AppContext';
import { LandingPage } from '../../features/guest/pages/LandingPage/LandingPage';
import { CourseDiscovery } from '../../features/guest/pages/CourseDiscovery/CourseDiscovery';
import { CoursePreview } from '../../features/guest/pages/CoursePreview/CoursePreview';
import { SharedNoteView } from '../../features/guest/pages/SharedNoteView/SharedNoteView';
import { PacketPreview } from '../../features/guest/pages/PacketPreview/PacketPreview';
import { TopicFeedback } from '../../features/guest/pages/TopicFeedback/TopicFeedback';
import { LoginPage } from '../../features/guest/pages/LoginPage/LoginPage';
import { RegisterPage } from '../../features/guest/pages/RegisterPage/RegisterPage';
import { StudentDashboard } from '../../features/student/pages/StudentDashboard/StudentDashboard';
import { LearningInterface } from '../../features/student/pages/LearningInterface/LearningInterface';
import { TopologyEditor } from '../../features/student/pages/TopologyEditor/TopologyEditor';
import { PacketSimulation } from '../../features/student/pages/PacketSimulation/PacketSimulation';
import { NetworkCalculation } from '../../features/student/pages/NetworkCalculation/NetworkCalculation';
import { ProtocolFlashcards } from '../../features/student/pages/ProtocolFlashcards/ProtocolFlashcards';
import { BossBattle } from '../../features/student/pages/BossBattle/BossBattle';
import { NotesHub } from '../../features/student/pages/NotesHub/NotesHub';
import { LecturerDashboard } from '../../features/lecturer/pages/LecturerDashboard/LecturerDashboard';
import { ClassroomManagement } from '../../features/lecturer/pages/ClassroomManagement/ClassroomManagement';
import { LecturerGrading } from '../../features/lecturer/pages/LecturerGrading/LecturerGrading';
import { LecturerKnowledgeManagement } from '../../features/lecturer/pages/LecturerKnowledgeManagement/LecturerKnowledgeManagement';
import { LecturerTopologyBuilder } from '../../features/lecturer/pages/LecturerTopologyBuilder/LecturerTopologyBuilder';
import { LecturerExerciseBuild } from '../../features/lecturer/pages/LecturerExerciseBuild/LecturerExerciseBuild';
import { LecturerSharedProposals } from '../../features/lecturer/pages/LecturerSharedProposals/LecturerSharedProposals';
import { LearningAnalytics } from '../../features/lecturer/pages/LearningAnalytics/LearningAnalytics';
import { AdminDashboard } from '../../features/admin/pages/AdminDashboard/AdminDashboard';
import { ContentModeration } from '../../features/admin/pages/ContentModeration/ContentModeration';
import { DeviceConfiguration } from '../../features/admin/pages/DeviceConfiguration/DeviceConfiguration';
import { UserManagement } from '../../features/admin/pages/UserManagement/UserManagement';
import { ForbiddenPage } from './ForbiddenPage/ForbiddenPage';
import { NotFoundPage } from './NotFoundPage/NotFoundPage';

const PUBLIC_ROUTES = new Set([
  'landing',
  'discovery',
  'course-preview',
  'shared-note',
  'packet-preview',
  'topic-feedback',
  'login',
  'register',
  '403',
  '404',
]);

const STUDENT_ROUTES = new Set([
  'student-dashboard',
  'learning',
  'topology-editor',
  'packet-sim',
  'network-calc',
  'protocol-flashcards',
  'boss-battle',
  'notes',
]);

const LECTURER_ROUTES = new Set([
  'lecturer-dashboard',
  'classrooms',
  'teacher-grading',
  'knowledge',
  'teacher-topology-builder',
  'teacher-exercise-build',
  'proposals',
  'analytics',
]);

const ADMIN_ROUTES = new Set([
  'admin-dashboard',
  'moderation',
  'admin-user-management',
  'admin-device-config',
]);

export const PageRouter = () => {
  const { page, state } = useApp();
  const role = state?.role ?? 'guest';

  if (page === '403') {
    return <ForbiddenPage />;
  }

  const isKnownRoute =
    PUBLIC_ROUTES.has(page) ||
    STUDENT_ROUTES.has(page) ||
    LECTURER_ROUTES.has(page) ||
    ADMIN_ROUTES.has(page);

  if (page === '404' || !isKnownRoute) {
    return <NotFoundPage />;
  }

  if (STUDENT_ROUTES.has(page) && role !== 'student') {
    return <ForbiddenPage />;
  }

  if (LECTURER_ROUTES.has(page) && role !== 'lecturer') {
    return <ForbiddenPage />;
  }

  if (ADMIN_ROUTES.has(page) && role !== 'admin') {
    return <ForbiddenPage />;
  }

  switch (page) {
    case 'landing':
      return <LandingPage />;
    case 'discovery':
      return <CourseDiscovery />;
    case 'course-preview':
      return <CoursePreview />;
    case 'shared-note':
      return <SharedNoteView />;
    case 'packet-preview':
      return <PacketPreview />;
    case 'topic-feedback':
      return <TopicFeedback />;
    case 'login':
      return <LoginPage />;
    case 'register':
      return <RegisterPage />;
    case 'student-dashboard':
      return <StudentDashboard />;
    case 'learning':
      return <LearningInterface />;
    case 'topology-editor':
      return <TopologyEditor />;
    case 'packet-sim':
      return <PacketSimulation />;
    case 'network-calc':
      return <NetworkCalculation />;
    case 'protocol-flashcards':
      return <ProtocolFlashcards />;
    case 'boss-battle':
      return <BossBattle />;
    case 'notes':
      return <NotesHub />;
    case 'lecturer-dashboard':
      return <LecturerDashboard />;
    case 'classrooms':
      return <ClassroomManagement />;
    case 'teacher-grading':
      return <LecturerGrading />;
    case 'knowledge':
      return <LecturerKnowledgeManagement />;
    case 'teacher-topology-builder':
      return <LecturerTopologyBuilder />;
    case 'teacher-exercise-build':
      return <LecturerExerciseBuild />;
    case 'proposals':
      return <LecturerSharedProposals />;
    case 'analytics':
      return <LearningAnalytics />;
    case 'admin-dashboard':
      return <AdminDashboard />;
    case 'moderation':
      return <ContentModeration />;
    case 'admin-user-management':
      return <UserManagement />;
    case 'admin-device-config':
      return <DeviceConfiguration />;
    default:
      return <NotFoundPage />;
  }
};
