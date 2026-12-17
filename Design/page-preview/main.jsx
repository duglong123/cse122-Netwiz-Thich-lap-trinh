import React from 'react';
import ReactDOM from 'react-dom/client';
import '../../src/styles/index.css';
import { AppProvider } from '../../src/store/AppContext';
import { PagePreview } from './PagePreview/PagePreview';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppProvider>
      <PagePreview />
    </AppProvider>
  </React.StrictMode>,
);
