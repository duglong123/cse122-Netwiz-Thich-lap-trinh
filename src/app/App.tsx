import React from 'react';
import { AppProvider, useApp } from '../store/AppContext';
import { AcademyShell } from '../components/layout/AcademyShell';
import { ToastContainer } from '../components/ui/DataFeedback';
import { LoginModal } from '../features/guest/components/LoginModal';
import { PageRouter } from './router/PageRouter';

const RootLayout: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  return (
    <>
      <AcademyShell>
        <PageRouter />
      </AcademyShell>
      <LoginModal />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <RootLayout />
  </AppProvider>
);

export default App;
