import React from 'react';
import { useApp } from '../../store/AppContext';
import { LandingPage } from '../../features/guest/pages/LandingPage';
import { CourseDiscovery } from '../../features/guest/pages/CourseDiscovery';
import { CoursePreview } from '../../features/guest/pages/CoursePreview';
import { SharedNoteView } from '../../features/guest/pages/SharedNoteView';
import { StudentDashboard } from '../../features/student/pages/StudentDashboard';
import { LearningInterface } from '../../features/student/pages/LearningInterface';
import { BossBattle } from '../../features/student/pages/BossBattle';
import { NotesHub } from '../../features/student/pages/NotesHub';
import { LecturerDashboard } from '../../features/lecturer/pages/LecturerDashboard';
import { ClassroomManagement } from '../../features/lecturer/pages/ClassroomManagement';
import { KnowledgeManagement } from '../../features/lecturer/pages/KnowledgeManagement';
import { SharedProposals } from '../../features/lecturer/pages/SharedProposals';
import { LearningAnalytics } from '../../features/lecturer/pages/LearningAnalytics';
import { AdminDashboard } from '../../features/admin/pages/AdminDashboard';
import { ContentModeration } from '../../features/admin/pages/ContentModeration';

export const PageRouter: React.FC = () => {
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
