import React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import { Admin } from './pages/Admin';
import { Portfolio } from './pages/Portfolio';

export function App() {
  return (
    <ToastProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Portfolio />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Portfolio />} />
        </Routes>
      </HashRouter>
    </ToastProvider>
  );
}

export default App;