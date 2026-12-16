import React from 'react';
import { AppProvider, useApp } from '../store/AppContext';
import { AcademyShell } from '../components/layout/AcademyShell/AcademyShell';
import { ToastContainer } from '../components/ui/DataFeedback/DataFeedback';
import { LoginModal } from '../features/guest/components/LoginModal/LoginModal';
import { PageRouter } from './router/PageRouter';

const RootLayout = () => {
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

export const App = () => (
  <AppProvider>
    <RootLayout />
  </AppProvider>
);

export default App;
