import React from 'react';
import { Route, Routes } from 'react-router-dom';

import Layout from './components/Layout';
import HomePage from './pages/Home/HomePage';
import AssessmentPage from './pages/Assessment/AssessmentPage';
import ReportPage from './pages/Report/ReportPage';
import AdminLoginPage from './pages/Admin/AdminLoginPage';
import AdminRecordsPage from './pages/Admin/AdminRecordsPage';
import AdminReportPage from './pages/Admin/AdminReportPage';
import NotFound from './pages/NotFound/NotFound';

const RoutesComponent = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="assessment/:scaleKey" element={<AssessmentPage />} />
        <Route path="report/:recordId" element={<ReportPage />} />
      </Route>
      <Route path="admin/login" element={<AdminLoginPage />} />
      <Route path="admin/records" element={<AdminRecordsPage />} />
      <Route path="admin/records/:id" element={<AdminReportPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default RoutesComponent;
