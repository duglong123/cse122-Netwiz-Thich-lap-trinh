import React from 'react';
import { useApp } from '../../store/AppContext';
import { LandingPage } from '../../features/guest/pages/LandingPage/LandingPage';
import { CourseDiscovery } from '../../features/guest/pages/CourseDiscovery/CourseDiscovery';
import { CoursePreview } from '../../features/guest/pages/CoursePreview/CoursePreview';
import { SharedNoteView } from '../../features/guest/pages/SharedNoteView/SharedNoteView';
import { LoginPage } from '../../features/guest/pages/LoginPage/LoginPage';
import { RegisterPage } from '../../features/guest/pages/RegisterPage/RegisterPage';
import { StudentDashboard } from '../../features/student/pages/StudentDashboard/StudentDashboard';
import { LearningInterface } from '../../features/student/pages/LearningInterface/LearningInterface';
import { BossBattle } from '../../features/student/pages/BossBattle/BossBattle';
import { NotesHub } from '../../features/student/pages/NotesHub/NotesHub';
import { LecturerDashboard } from '../../features/lecturer/pages/LecturerDashboard/LecturerDashboard';
import { ClassroomManagement } from '../../features/lecturer/pages/ClassroomManagement/ClassroomManagement';
import { KnowledgeManagement } from '../../features/lecturer/pages/KnowledgeManagement/KnowledgeManagement';
import { SharedProposals } from '../../features/lecturer/pages/SharedProposals/SharedProposals';
import { LearningAnalytics } from '../../features/lecturer/pages/LearningAnalytics/LearningAnalytics';
import { AdminDashboard } from '../../features/admin/pages/AdminDashboard/AdminDashboard';
import { ContentModeration } from '../../features/admin/pages/ContentModeration/ContentModeration';

export const PageRouter = () => {
  const { page } = useApp();

  switch (page) {
    case 'landing':
      return <LandingPage />;
    case 'discovery':
      return <CourseDiscovery />;
    case 'course-preview':
      return <CoursePreview />;
    case 'shared-note':
      return <SharedNoteView />;
    case 'login':
      return <LoginPage />;
    case 'register':
      return <RegisterPage />;
    case 'student-dashboard':
      return <StudentDashboard />;
    case 'learning':
      return <LearningInterface />;
    case 'boss-battle':
      return <BossBattle />;
    case 'notes':
      return <NotesHub />;
    case 'lecturer-dashboard':
      return <LecturerDashboard />;
    case 'classrooms':
      return <ClassroomManagement />;
    case 'knowledge':
      return <KnowledgeManagement />;
    case 'proposals':
      return <SharedProposals />;
    case 'analytics':
      return <LearningAnalytics />;
    case 'admin-dashboard':
      return <AdminDashboard />;
    case 'moderation':
      return <ContentModeration />;
    default:
      return <LandingPage />;
  }
};
