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
import HisLayout from './components/HisLayout';
import HisDashboardPage from './pages/His/Dashboard/HisDashboardPage';
import AdmissionPage from './pages/His/Inpatient/AdmissionPage';
import InpatientListPage from './pages/His/Inpatient/InpatientListPage';
import BedsPage from './pages/His/Inpatient/BedsPage';
import DischargePage from './pages/His/Inpatient/DischargePage';
import TransferPage from './pages/His/Inpatient/TransferPage';
import OrdersPage from './pages/His/Doctor/OrdersPage';
import ProgressPage from './pages/His/Doctor/ProgressPage';
import ExecutePage from './pages/His/Nurse/ExecutePage';
import VitalPage from './pages/His/Nurse/VitalPage';
import NursingPage from './pages/His/Nurse/NursingPage';
import BedBoardPage from './pages/His/Nurse/BedBoardPage';
import InventoryPage from './pages/His/Pharmacy/InventoryPage';
import DispensePage from './pages/His/Pharmacy/DispensePage';
import OutpatientPage from './pages/His/Cashier/OutpatientPage';
import DepositPage from './pages/His/Cashier/DepositPage';
import DailyListPage from './pages/His/Cashier/DailyListPage';
import DischargeSettlePage from './pages/His/Cashier/DischargeSettlePage';
import LabPage from './pages/His/Exam/LabPage';
import RadiologyPage from './pages/His/Exam/RadiologyPage';
import UltrasoundPage from './pages/His/Exam/UltrasoundPage';
import EcgPage from './pages/His/Exam/EcgPage';
import EndoscopyPage from './pages/His/Exam/EndoscopyPage';
import PathologyPage from './pages/His/Exam/PathologyPage';
import RecordHomePage from './pages/His/RecordHome/RecordHomePage';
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
        <Route path="his" element={<HisLayout />}>
          <Route index element={<HisDashboardPage />} />
          <Route path="dashboard" element={<HisDashboardPage />} />
          <Route path="inpatient" element={<InpatientListPage />} />
          <Route path="inpatient/admission" element={<AdmissionPage />} />
          <Route path="inpatient/beds" element={<BedsPage />} />
          <Route path="inpatient/discharge" element={<DischargePage />} />
          <Route path="inpatient/transfer" element={<TransferPage />} />
          <Route path="doctor/orders" element={<OrdersPage />} />
          <Route path="doctor/progress" element={<ProgressPage />} />
          <Route path="nurse/execute" element={<ExecutePage />} />
          <Route path="nurse/vital" element={<VitalPage />} />
          <Route path="nurse/nursing" element={<NursingPage />} />
          <Route path="nurse/bed-board" element={<BedBoardPage />} />
          <Route path="pharmacy/inventory" element={<InventoryPage />} />
          <Route path="pharmacy/dispense" element={<DispensePage />} />
          <Route path="cashier/outpatient" element={<OutpatientPage />} />
          <Route path="cashier/deposit" element={<DepositPage />} />
          <Route path="cashier/daily-list" element={<DailyListPage />} />
          <Route path="cashier/discharge-settle" element={<DischargeSettlePage />} />
          <Route path="exam/lab" element={<LabPage />} />
          <Route path="exam/radiology" element={<RadiologyPage />} />
          <Route path="exam/ultrasound" element={<UltrasoundPage />} />
          <Route path="exam/ecg" element={<EcgPage />} />
          <Route path="exam/endoscopy" element={<EndoscopyPage />} />
          <Route path="exam/pathology" element={<PathologyPage />} />
          <Route path="record-home" element={<RecordHomePage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
    </Routes>
    </SiteGuard>
  );
};

export default RoutesComponent;
