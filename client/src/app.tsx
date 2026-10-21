import React from 'react';
import { Route, Routes } from 'react-router-dom';

import SiteGuard from './components/SiteGuard';
import Layout from './components/Layout';
import HomePage from './pages/Home/HomePage';
import AssessmentPage from './pages/Assessment/AssessmentPage';
import ReportPage from './pages/Report/ReportPage';
import AdminLoginPage from './pages/Admin/AdminLoginPage';
import AdminRecordsPage from './pages/Admin/AdminRecordsPage';
import AdminReportPage from './pages/Admin/AdminReportPage';
import AdminSettingsPage from './pages/Admin/AdminSettingsPage';
import AdminAnnouncementsPage from './pages/Admin/AdminAnnouncementsPage';
import AdminDashboardPage from './pages/Admin/AdminDashboardPage';
import AdminTasksPage from './pages/Admin/AdminTasksPage';
import AdminTaskReportPage from './pages/Admin/AdminTaskReportPage';
import AdminClinicRecordsPage from './pages/Admin/AdminClinicRecordsPage';
import AdminClinicDetailPage from './pages/Admin/AdminClinicDetailPage';
import TaskPage from './pages/Task/TaskPage';
import TaskReportPage from './pages/Task/TaskReportPage';
import EncyclopediaPage from './pages/Encyclopedia/EncyclopediaPage';
import DiseaseDetailPage from './pages/Encyclopedia/DiseaseDetailPage';
import MedicationPage from './pages/Medication/MedicationPage';
import MedicationDetailPage from './pages/Medication/MedicationDetailPage';
import SmartSelectPage from './pages/SmartSelect/SmartSelectPage';
import SmartAssessPage from './pages/SmartSelect/SmartAssessPage';
import SmartReportPage from './pages/SmartSelect/SmartReportPage';
import ClinicHomePage from './pages/Clinic/ClinicHomePage';
import ClinicConsultPage from './pages/Clinic/ClinicConsultPage';
import ClinicRecordPage from './pages/Clinic/ClinicRecordPage';
import ClinicListPage from './pages/Clinic/ClinicListPage';
import ClinicAssessmentTaskPage from './pages/Clinic/ClinicAssessmentTaskPage';
import UserLoginPage from './pages/User/UserLoginPage';
import ForgotPasswordPage from './pages/User/ForgotPasswordPage';
import UserMyRecordsPage from './pages/User/UserMyRecordsPage';
import UserProfilePage from './pages/User/ProfilePage';
import NotFound from './pages/NotFound/NotFound';

const RoutesComponent = () => {
  return (
    <SiteGuard>
      <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="assessment/:scaleKey" element={<AssessmentPage />} />
        <Route path="report/:recordId" element={<ReportPage />} />
      </Route>
      <Route path="user/login" element={<UserLoginPage />} />
      <Route path="user/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="user/my-records" element={<UserMyRecordsPage />} />
      <Route path="user/profile" element={<UserProfilePage />} />
      <Route path="admin/login" element={<AdminLoginPage />} />
      <Route path="admin/records" element={<AdminRecordsPage />} />
      <Route path="admin/records/:id" element={<AdminReportPage />} />
      <Route path="admin/settings" element={<AdminSettingsPage />} />
      <Route path="admin/announcements" element={<AdminAnnouncementsPage />} />
        <Route path="admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="admin/tasks" element={<AdminTasksPage />} />
        <Route path="admin/tasks/:taskId/records/:participantKey" element={<AdminTaskReportPage />} />
        <Route path="admin/clinic/records" element={<AdminClinicRecordsPage />} />
        <Route path="admin/clinic/records/:id" element={<AdminClinicDetailPage />} />
        <Route path="task/:taskId" element={<TaskPage />} />
        <Route path="task/:taskId/report" element={<TaskReportPage />} />
        <Route path="encyclopedia" element={<EncyclopediaPage />} />
        <Route path="encyclopedia/:diseaseKey" element={<DiseaseDetailPage />} />
        <Route path="medication" element={<MedicationPage />} />
        <Route path="medication/:drugKey" element={<MedicationDetailPage />} />
        <Route path="smart-select" element={<SmartSelectPage />} />
        <Route path="smart-assess" element={<SmartAssessPage />} />
        <Route path="smart-report" element={<SmartReportPage />} />
        <Route path="clinic" element={<ClinicHomePage />} />
        <Route path="clinic/consult" element={<ClinicConsultPage />} />
        <Route path="clinic/record/:id" element={<ClinicRecordPage />} />
        <Route path="clinic/my-records" element={<ClinicListPage />} />
        <Route path="clinic/assessment-task" element={<ClinicAssessmentTaskPage />} />
        <Route path="*" element={<NotFound />} />
    </Routes>
    </SiteGuard>
  );
};

export default RoutesComponent;
