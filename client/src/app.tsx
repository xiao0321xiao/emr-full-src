import React from 'react';
import { Route, Routes, useNavigate, useLocation, Outlet, Navigate } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Button } from '@client/src/components/ui/button';

import { ThemeProvider } from './contexts/ThemeContext';
import { checkAndClearOldData } from './utils/clear-stale-data';
import { lazyWithRetry } from './utils/lazy-retry';
import { getAllGlobalPatients, syncGlobalPatientsFromApi } from './utils/patient-store';

// 首屏加载耗时打点起点
if (typeof window !== 'undefined' && window.performance) {
  (window as { __APP_START__?: number }).__APP_START__ = performance.now();
}

checkAndClearOldData();
// 初始化全局患者存储（预设患者 + 从LEKE门诊迁移）
void getAllGlobalPatients();
// 从 HIS 患者主档补齐全局患者（住院号/床号/入院日期来自 admissions），否则医嘱工作台等信息栏全是「-」
void syncGlobalPatientsFromApi().catch(() => {});

import SiteGuard from './components/SiteGuard';
import { GlobalAppBar } from './components/GlobalAppBar';
import AdminAuthGuard from './components/AdminAuthGuard';
import Layout from './components/Layout';
import PageLoader from './components/PageLoader';
import DisclaimerModal from './components/DisclaimerModal';
import { HisAuthProvider, HisAuthGuard } from './contexts/HisAuthContext';
import HomePage from './pages/Home/HomePage';
import StaffIdGate from './components/StaffIdGate';
import AssessmentPage from './pages/Assessment/AssessmentPage';
import ReportPage from './pages/Report/ReportPage';
import CombinedReportPage from './pages/Report/CombinedReportPage';
import AdminLoginPage from './pages/Admin/AdminLoginPage';
import UserLoginPage from './pages/User/UserLoginPage';
import ForgotPasswordPage from './pages/User/ForgotPasswordPage';
import PortalPage from './pages/Portal/PortalPage';
import DoctorIntroPage from './pages/Doctor/DoctorIntroPage';
import NotFound from './pages/NotFound/NotFound';

// === 重量级页面：React.lazy 按需加载 ===
// Admin 模块
const AdminRecordsPage = lazyWithRetry(() => import('./pages/Admin/AdminRecordsPage'));
const AdminReportPage = lazyWithRetry(() => import('./pages/Admin/AdminReportPage'));
const AdminSettingsPage = lazyWithRetry(() => import('./pages/Admin/AdminSettingsPage'));
const AdminAnnouncementsPage = lazyWithRetry(() => import('./pages/Admin/AdminAnnouncementsPage'));
const AdminDashboardPage = lazyWithRetry(() => import('./pages/Admin/AdminDashboardPage'));
const AdminTasksPage = lazyWithRetry(() => import('./pages/Admin/AdminTasksPage'));
const AdminTaskReportPage = lazyWithRetry(() => import('./pages/Admin/AdminTaskReportPage'));
const AdminClinicRecordsPage = lazyWithRetry(() => import('./pages/Admin/AdminClinicRecordsPage'));
const AdminPendingAssessmentsPage = lazyWithRetry(() => import('./pages/Admin/AdminPendingAssessmentsPage'));
const AdminClinicDetailPage = lazyWithRetry(() => import('./pages/Admin/AdminClinicDetailPage'));
const AdminPatientManagePage = lazyWithRetry(() => import('./pages/Admin/AdminPatientManagePage'));
const AdminPortalRequestsPage = lazyWithRetry(() => import('./pages/Admin/AdminPortalRequestsPage'));
const AdminAssessmentCodesPage = lazyWithRetry(() => import('./pages/Admin/AdminAssessmentCodesPage'));

// Task / SmartSelect / Encyclopedia / Medication / Clinic / User
const TaskPage = lazyWithRetry(() => import('./pages/Task/TaskPage'));
const TaskReportPage = lazyWithRetry(() => import('./pages/Task/TaskReportPage'));
const EncyclopediaPage = lazyWithRetry(() => import('./pages/Encyclopedia/EncyclopediaPage'));
const DiseaseDetailPage = lazyWithRetry(() => import('./pages/Encyclopedia/DiseaseDetailPage'));
const MedicationPage = lazyWithRetry(() => import('./pages/Medication/MedicationPage'));
const MedicationDetailPage = lazyWithRetry(() => import('./pages/Medication/MedicationDetailPage'));
const SmartSelectPage = lazyWithRetry(() => import('./pages/SmartSelect/SmartSelectPage'));
const SmartAssessPage = lazyWithRetry(() => import('./pages/SmartSelect/SmartAssessPage'));
const SmartReportPage = lazyWithRetry(() => import('./pages/SmartSelect/SmartReportPage'));
const ClinicHomePage = lazyWithRetry(() => import('./pages/Clinic/ClinicHomePage'));
const ClinicConsultPage = lazyWithRetry(() => import('./pages/Clinic/ClinicConsultPage'));
const ClinicRecordPage = lazyWithRetry(() => import('./pages/Clinic/ClinicRecordPage'));
const ClinicListPage = lazyWithRetry(() => import('./pages/Clinic/ClinicListPage'));
const ClinicAssessmentTaskPage = lazyWithRetry(() => import('./pages/Clinic/ClinicAssessmentTaskPage'));
const ClinicReportMailPage = lazyWithRetry(() => import('./pages/Clinic/ClinicReportMailPage'));
const AssessmentBatchPage = lazyWithRetry(() => import('./pages/Assessment/AssessmentBatchPage'));
const SelfCheckPage = lazyWithRetry(() => import('./pages/Clinic/SelfCheckPage'));
const UserMyRecordsPage = lazyWithRetry(() => import('./pages/User/UserMyRecordsPage'));
const UserProfilePage = lazyWithRetry(() => import('./pages/User/ProfilePage'));

// HIS & Hospital 模块全部懒加载
const HisLayout = lazyWithRetry(() => import('./components/HisLayout'));
const HisDashboardPage = lazyWithRetry(() => import('./pages/His/Dashboard/HisDashboardPage'));
const AdmissionPage = lazyWithRetry(() => import('./pages/His/Inpatient/AdmissionPage'));
const InpatientListPage = lazyWithRetry(() => import('./pages/His/Inpatient/InpatientListPage'));
const BedsPage = lazyWithRetry(() => import('./pages/His/Inpatient/BedsPage'));
const DischargePage = lazyWithRetry(() => import('./pages/His/Inpatient/DischargePage'));
const TransferPage = lazyWithRetry(() => import('./pages/His/Inpatient/TransferPage'));
const OrdersPage = lazyWithRetry(() => import('./pages/His/Doctor/OrdersPage'));
const ProgressPage = lazyWithRetry(() => import('./pages/His/Doctor/ProgressPage'));
const ExecutePage = lazyWithRetry(() => import('./pages/His/Nurse/ExecutePage'));
const VitalPage = lazyWithRetry(() => import('./pages/His/Nurse/VitalPage'));
const NursingPage = lazyWithRetry(() => import('./pages/His/Nurse/NursingPage'));
const BedBoardPage = lazyWithRetry(() => import('./pages/His/Nurse/BedBoardPage'));
const InventoryPage = lazyWithRetry(() => import('./pages/His/Pharmacy/InventoryPage'));
const DispensePage = lazyWithRetry(() => import('./pages/His/Pharmacy/DispensePage'));
const OutpatientPage = lazyWithRetry(() => import('./pages/His/Cashier/OutpatientPage'));
const DepositPage = lazyWithRetry(() => import('./pages/His/Cashier/DepositPage'));
const DailyListPage = lazyWithRetry(() => import('./pages/His/Cashier/DailyListPage'));
const DischargeSettlePage = lazyWithRetry(() => import('./pages/His/Cashier/DischargeSettlePage'));
const LabPage = lazyWithRetry(() => import('./pages/His/Exam/LabPage'));
const RadiologyPage = lazyWithRetry(() => import('./pages/His/Exam/RadiologyPage'));
const UltrasoundPage = lazyWithRetry(() => import('./pages/His/Exam/UltrasoundPage'));
const EcgPage = lazyWithRetry(() => import('./pages/His/Exam/EcgPage'));
const EndoscopyPage = lazyWithRetry(() => import('./pages/His/Exam/EndoscopyPage'));
const PathologyPage = lazyWithRetry(() => import('./pages/His/Exam/PathologyPage'));
const RecordHomePage = lazyWithRetry(() => import('./pages/His/RecordHome/RecordHomePage'));
const DocumentRecordsPage = lazyWithRetry(() => import('./pages/His/RecordHome/DocumentRecordsPage'));
const ClinicWorkstationPage = lazyWithRetry(() => import('./pages/His/Outpatient/ClinicWorkstationPage'));
const ClinicRecordsPage = lazyWithRetry(() => import('./pages/His/Outpatient/ClinicRecordsPage'));
const ClinicQcPage = lazyWithRetry(() => import('./pages/His/QualityControl/ClinicQcPage'));
const ModuleLoginGate = lazyWithRetry(() => import('./components/ModuleLoginGate'));
const DoctorManagementPage = lazyWithRetry(() => import('./pages/His/DoctorManagementPage'));
const NurseManagementPage = lazyWithRetry(() => import('./pages/His/NurseManagementPage'));
const TechnicianManagementPage = lazyWithRetry(() => import('./pages/His/TechnicianManagementPage'));
const PatientManagementPage = lazyWithRetry(() => import('./pages/His/PatientManagementPage'));
const AuditLogPage = lazyWithRetry(() => import('./pages/His/Platform/AuditLogPage'));
const SystemDictPage = lazyWithRetry(() => import('./pages/His/Platform/SystemDictPage'));
const AnnouncementPage = lazyWithRetry(() => import('./pages/His/Platform/AnnouncementPage'));
const DepartmentPage = lazyWithRetry(() => import('./pages/His/BasicData/DepartmentPage'));
const DrugDictPage = lazyWithRetry(() => import('./pages/His/BasicData/DrugDictPage'));
const TreatmentPage = lazyWithRetry(() => import('./pages/His/BasicData/TreatmentPage'));
const BedDictPage = lazyWithRetry(() => import('./pages/His/BasicData/BedDictPage'));
const TriagePage = lazyWithRetry(() => import('./pages/His/Outpatient/TriagePage'));
const WarehousePage = lazyWithRetry(() => import('./pages/His/Pharmacy/WarehousePage'));
const WarehouseHomePage = lazyWithRetry(() => import('./pages/His/Pharmacy/WarehouseHomePage'));
const DrugInboundPage = lazyWithRetry(() => import('./pages/His/Pharmacy/DrugInboundPage'));
const DrugOutboundPage = lazyWithRetry(() => import('./pages/His/Pharmacy/DrugOutboundPage'));
const EmergencyTriagePage = lazyWithRetry(() => import('./pages/His/Emergency/TriagePage'));
const FinanceDashboardPage = lazyWithRetry(() => import('./pages/His/Finance/DashboardPage'));
const FinanceHomePage = lazyWithRetry(() => import('./pages/His/Finance/FinanceHomePage'));
const HisRegistrationPage = lazyWithRetry(() => import('./pages/His/Cashier/RegistrationPage'));
const IntegrationHomePage = lazyWithRetry(() => import('./pages/His/Integration/IntegrationHomePage'));
const BasicDataHomePage = lazyWithRetry(() => import('./pages/His/BasicData/BasicDataHomePage'));
const ExamHomePage = lazyWithRetry(() => import('./pages/His/Exam/ExamHomePage'));
const EmergencyHomePage = lazyWithRetry(() => import('./pages/His/Emergency/EmergencyHomePage'));
const OutpatientPrescriptionHisPage = lazyWithRetry(() => import('./pages/His/Outpatient/OutpatientPrescriptionPage'));
const HisEmrEntryPage = lazyWithRetry(() => import('./pages/His/EmrEntryPage'));
const BedManagementPage = lazyWithRetry(() => import('./pages/His/Inpatient/BedManagementPage'));
const SurgeryManagementPage = lazyWithRetry(() => import('./pages/His/SurgeryManagementPage'));
const HisSecurityPage = lazyWithRetry(() => import('./pages/His/Platform/SecurityPage'));
const ApiDocPage = lazyWithRetry(() => import('./pages/His/Integration/ApiDocPage'));
const InsuranceSettlePage = lazyWithRetry(() => import('./pages/His/Integration/InsuranceSettlePage'));
const OperationLogPage = lazyWithRetry(() => import('./pages/His/Integration/OperationLogPage'));
const ApiManagePage = lazyWithRetry(() => import('./pages/His/Integration/ApiManagePage'));
const EmailTemplatesPage = lazyWithRetry(() => import('./pages/His/Email/EmailTemplatesPage'));
const EmailLogsPage = lazyWithRetry(() => import('./pages/His/Email/EmailLogsPage'));
const EmailPatientsPage = lazyWithRetry(() => import('./pages/His/Email/EmailPatientsPage'));
const EmailRulesPage = lazyWithRetry(() => import('./pages/His/Email/EmailRulesPage'));

// Hospital 模块
const HospitalNavPage = lazyWithRetry(() => import('./pages/Hospital/HospitalNavPage'));
import PatientPortalPage from './pages/PatientPortal/PatientPortalPage';
import DoctorConsultMobilePage from './pages/DoctorMobile/DoctorConsultMobilePage';
import InpatientStationLayout from './pages/Hospital/InpatientStationLayout';
const EmrLayout = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrLayout'));
const EmrDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDashboardPage'));
const OutpatientEmrPage = lazyWithRetry(() => import('./pages/Hospital/Emr/OutpatientEmrPage'));
const InpatientEmrPage = lazyWithRetry(() => import('./pages/Hospital/Emr/InpatientEmrPage'));
const EmrOrdersPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrOrdersPage'));
const QualityListPage = lazyWithRetry(() => import('./pages/Hospital/Emr/QualityListPage'));
const QualityDefectPage = lazyWithRetry(() => import('./pages/Hospital/Emr/QualityDefectPage'));
const ConsentSurgeryPage = lazyWithRetry(() => import('./pages/Hospital/Emr/ConsentSurgeryPage'));
const ConsentAnesthesiaPage = lazyWithRetry(() => import('./pages/Hospital/Emr/ConsentAnesthesiaPage'));
const ConsentSpecialPage = lazyWithRetry(() => import('./pages/Hospital/Emr/ConsentSpecialPage'));
const ConsentSelfPayPage = lazyWithRetry(() => import('./pages/Hospital/Emr/ConsentSelfPayPage'));
const ConsentCriticalPage = lazyWithRetry(() => import('./pages/Hospital/Emr/ConsentCriticalPage'));
const EmrOutpatientNewPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrOutpatientNewPage'));
const EmrOutpatientListPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrOutpatientListPage'));
const EmrOutpatientTemplatesPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrOutpatientTemplatesPage'));
const EmrAdmissionNotePage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrAdmissionNotePage'));
const EmrReadmissionPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrReadmissionPage'));
const EmrInpatientRecordPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrInpatientRecordPage'));
const EmrFirstCoursePage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrFirstCoursePage'));
const EmrPreopSummaryPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrPreopSummaryPage'));
const EmrPostopCoursePage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrPostopCoursePage'));
const EmrDailyCoursePage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDailyCoursePage'));
const EmrRoundsPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrRoundsPage'));
const EmrDiscussionPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDiscussionPage'));
const CourseRecordPage = lazyWithRetry(() => import('./pages/Hospital/Emr/CourseRecordPage'));
const EmrShiftPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrShiftPage'));
const EmrTransferPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrTransferPage'));
const EmrSurgeryNotePage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrSurgeryNotePage'));
const EmrAnesthesiaNotePage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrAnesthesiaNotePage'));
const EmrDischargeSummaryPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDischargeSummaryPage'));
const EmrDischargeDiagnosisPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDischargeDiagnosisPage'));
const EmrDischargeRecordPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDischargeRecordPage'));
const EmrConsultationNotePage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrConsultationNotePage'));
const EmrRecordHomePage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrRecordHomePage'));
const EmrDeathRecordPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDeathRecordPage'));
const EmrDeathDiscussionPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDeathDiscussionPage'));
const ConsentInvoluntaryPage = lazyWithRetry(() => import('./pages/Hospital/Emr/ConsentInvoluntaryPage'));
const ConsentNarcoticsPage = lazyWithRetry(() => import('./pages/Hospital/Emr/ConsentNarcoticsPage'));
const DocCenterPage = lazyWithRetry(() => import('./pages/Hospital/Emr/DocCenterPage'));
const EmrWorkbenchPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrWorkbenchPage'));
const EmrDocCenterPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrDocCenterPage'));
const DocFormPage = lazyWithRetry(() => import('./pages/Hospital/Emr/DocFormPage'));
const EmrOutpatientDocsPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrOutpatientDocsPage'));
const EmrInpatientDocsPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrInpatientDocsPage'));
const EmrSpecialtyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrSpecialtyDocsPage'));
const EmrConsentDocsPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrConsentDocsPage'));
const EmrOrdersDocsPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrOrdersDocsPage'));
const NisNursingDocsPage = lazyWithRetry(() => import('./pages/Hospital/Nis/NisNursingDocsPage'));
const OrSurgeryDocsPage = lazyWithRetry(() => import('./pages/Hospital/Or/OrSurgeryDocsPage'));
const EmrLongTermOrdersPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrLongTermOrdersPage'));
const EmrTemporaryOrdersPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrTemporaryOrdersPage'));
const EmrPrescriptionPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrPrescriptionPage'));
const OutpatientPrescriptionPage = lazyWithRetry(() => import('./pages/Hospital/Emr/OutpatientPrescriptionPage'));
const EmrOrderExecutionPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrOrderExecutionPage'));
const QualityArchivePage = lazyWithRetry(() => import('./pages/Hospital/Emr/QualityArchivePage'));
const QualityFinalPage = lazyWithRetry(() => import('./pages/Hospital/Emr/QualityFinalPage'));
const EmrSearchPatientPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrSearchPatientPage'));
const EmrSearchDiagnosisPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrSearchDiagnosisPage'));
const EmrSearchDepartmentPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrSearchDepartmentPage'));
const EmrTemplatesPage = lazyWithRetry(() => import('./pages/Hospital/Emr/EmrTemplatesPage'));
const TemplateListPage = lazyWithRetry(() => import('./pages/Hospital/Emr/TemplateListPage'));
const TemplateEditorPage = lazyWithRetry(() => import('./pages/Hospital/Emr/TemplateEditorPage'));
const ConsultationPage = lazyWithRetry(() => import('./pages/Hospital/Emr/ConsultationPage'));
const LisLayout = lazyWithRetry(() => import('./pages/Hospital/Lis/LisLayout'));
const LisDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Lis/LisDashboardPage'));
const SpecimenPage = lazyWithRetry(() => import('./pages/Hospital/Lis/SpecimenPage'));
const LisReportPage = lazyWithRetry(() => import('./pages/Hospital/Lis/ReportPage'));
const QcPage = lazyWithRetry(() => import('./pages/Hospital/Lis/QcPage'));
const LisHistoryPage = lazyWithRetry(() => import('./pages/Hospital/Lis/LisHistoryPage'));
const LisStatisticsPage = lazyWithRetry(() => import('./pages/Hospital/Lis/LisStatisticsPage'));
const LisLabReportsPage = lazyWithRetry(() => import('./pages/Hospital/Lis/LisLabReportsPage'));
const LisLabQcDocsPage = lazyWithRetry(() => import('./pages/Hospital/Lis/LisLabQcDocsPage'));
const PacsLayout = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsLayout'));
const PacsDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsDashboardPage'));
const StudyListPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/StudyListPage'));
const ViewerPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/ViewerPage'));
const PacsReportPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/ReportPage'));
const PacsImagingReportsPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsImagingReportsPage'));
const PacsPathologyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsPathologyDocsPage'));
const PacsContrastDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsContrastDocsPage'));
const PacsNuclearMedDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsNuclearMedDocsPage'));
const PacsRadiotherapyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsRadiotherapyDocsPage'));
const PacsEndoscopyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsEndoscopyDocsPage'));
const PacsCssdDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsCssdDocsPage'));
const PacsHboDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pacs/PacsHboDocsPage'));
const RisLayout = lazyWithRetry(() => import('./pages/Hospital/Ris/RisLayout'));
const RisDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Ris/RisDashboardPage'));
const RisAppointmentPage = lazyWithRetry(() => import('./pages/Hospital/Ris/AppointmentPage'));
const RegistrationPage = lazyWithRetry(() => import('./pages/Hospital/Ris/RegistrationPage'));
const RisReportPage = lazyWithRetry(() => import('./pages/Hospital/Ris/ReportPage'));
const NisLayout = lazyWithRetry(() => import('./pages/Hospital/Nis/NisLayout'));
const NisDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Nis/NisDashboardPage'));
const OrderExecutePage = lazyWithRetry(() => import('./pages/Hospital/Nis/OrderExecutePage'));
const NursingDocPage = lazyWithRetry(() => import('./pages/Hospital/Nis/NursingDocPage'));
const NisSchedulePage = lazyWithRetry(() => import('./pages/Hospital/Nis/SchedulePage'));
const NisPatientListPage = lazyWithRetry(() => import('./pages/Hospital/Nis/NisPatientListPage'));
const NisVitalSignsPage = lazyWithRetry(() => import('./pages/Hospital/Nis/NisVitalSignsPage'));
const NisQualityPage = lazyWithRetry(() => import('./pages/Hospital/Nis/NisQualityPage'));
const NisPerformancePage = lazyWithRetry(() => import('./pages/Hospital/Nis/NisPerformancePage'));
const OrLayout = lazyWithRetry(() => import('./pages/Hospital/Or/OrLayout'));
const OrDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Or/OrDashboardPage'));
const OrSchedulePage = lazyWithRetry(() => import('./pages/Hospital/Or/SchedulePage'));
const AnesthesiaPage = lazyWithRetry(() => import('./pages/Hospital/Or/AnesthesiaPage'));
const BillingPage = lazyWithRetry(() => import('./pages/Hospital/Or/BillingPage'));
const ConsumablesPage = lazyWithRetry(() => import('./pages/Hospital/Or/ConsumablesPage'));
const RoomsPage = lazyWithRetry(() => import('./pages/Hospital/Or/RoomsPage'));
const SurgeryRequestPage = lazyWithRetry(() => import('./pages/Hospital/Or/SurgeryRequestPage'));
const PreopVisitPage = lazyWithRetry(() => import('./pages/Hospital/Or/PreopVisitPage'));
const SurgeryRecordPage = lazyWithRetry(() => import('./pages/Hospital/Or/SurgeryRecordPage'));
const PacuPage = lazyWithRetry(() => import('./pages/Hospital/Or/PacuPage'));
const OrStatisticsPage = lazyWithRetry(() => import('./pages/Hospital/Or/OrStatisticsPage'));
const IcuLayout = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuLayout'));
const IcuDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuDashboardPage'));
const MonitorPage = lazyWithRetry(() => import('./pages/Hospital/Icu/MonitorPage'));
const IcuNursingPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuNursingPage'));
const IcuOrdersPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuOrdersPage'));
const IcuScoresPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuScoresPage'));
const IcuPatientOverviewPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuPatientOverviewPage'));
const IcuHandoverPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuHandoverPage'));
const IcuInfectionPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuInfectionPage'));
const IcuEquipmentPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuEquipmentPage'));
const IcuDocsPage = lazyWithRetry(() => import('./pages/Hospital/Icu/IcuDocsPage'));
const DialysisLayout = lazyWithRetry(() => import('./pages/Hospital/Dialysis/DialysisLayout'));
const DialysisDocsPage = lazyWithRetry(() => import('./pages/Hospital/Dialysis/DialysisDocsPage'));
const EmergencyLayout = lazyWithRetry(() => import('./pages/Hospital/Emergency/EmergencyLayout'));
const EmergencyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Emergency/EmergencyDocsPage'));
const ObstetricsLayout = lazyWithRetry(() => import('./pages/Hospital/Obstetrics/ObstetricsLayout'));
const ObstetricsDocsPage = lazyWithRetry(() => import('./pages/Hospital/Obstetrics/ObstetricsDocsPage'));
const NewbornLayout = lazyWithRetry(() => import('./pages/Hospital/Newborn/NewbornLayout'));
const NewbornDocsPage = lazyWithRetry(() => import('./pages/Hospital/Newborn/NewbornDocsPage'));
const DentalLayout = lazyWithRetry(() => import('./pages/Hospital/Dental/DentalLayout'));
const DentalDocsPage = lazyWithRetry(() => import('./pages/Hospital/Dental/DentalDocsPage'));
const OphthalmologyLayout = lazyWithRetry(() => import('./pages/Hospital/Ophthalmology/OphthalmologyLayout'));
const OphthalmologyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Ophthalmology/OphthalmologyDocsPage'));
const RehabLayout = lazyWithRetry(() => import('./pages/Hospital/Rehab/RehabLayout'));
const RehabDocsPage = lazyWithRetry(() => import('./pages/Hospital/Rehab/RehabDocsPage'));
const TcmLayout = lazyWithRetry(() => import('./pages/Hospital/Tcm/TcmLayout'));
const TcmDocsPage = lazyWithRetry(() => import('./pages/Hospital/Tcm/TcmDocsPage'));
const NutritionLayout = lazyWithRetry(() => import('./pages/Hospital/Nutrition/NutritionLayout'));
const NutritionDocsPage = lazyWithRetry(() => import('./pages/Hospital/Nutrition/NutritionDocsPage'));
const PsychologyLayout = lazyWithRetry(() => import('./pages/Hospital/Psychology/PsychologyLayout'));
const PsychologyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Psychology/PsychologyDocsPage'));
const PhysicalExamLayout = lazyWithRetry(() => import('./pages/Hospital/PhysicalExam/PhysicalExamLayout'));
const PhysicalExamDocsPage = lazyWithRetry(() => import('./pages/Hospital/PhysicalExam/PhysicalExamDocsPage'));
const PisLayout = lazyWithRetry(() => import('./pages/Hospital/Pis/PisLayout'));
const PisDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Pis/PisDashboardPage'));
const ReviewPage = lazyWithRetry(() => import('./pages/Hospital/Pis/ReviewPage'));
const PisDispensePage = lazyWithRetry(() => import('./pages/Hospital/Pis/DispensePage'));
const PisInventoryPage = lazyWithRetry(() => import('./pages/Hospital/Pis/InventoryPage'));
const StocktakePage = lazyWithRetry(() => import('./pages/Hospital/Pis/StocktakePage'));
const SpecialPage = lazyWithRetry(() => import('./pages/Hospital/Pis/SpecialPage'));
const DrugCatalogPage = lazyWithRetry(() => import('./pages/Hospital/Pis/DrugCatalogPage'));
const OutpatientPharmacyPage = lazyWithRetry(() => import('./pages/Hospital/Pis/OutpatientPharmacyPage'));
const InpatientPharmacyPage = lazyWithRetry(() => import('./pages/Hospital/Pis/InpatientPharmacyPage'));
const PisReportPage = lazyWithRetry(() => import('./pages/Hospital/Pis/PisReportPage'));
const PisPharmacyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pis/PisPharmacyDocsPage'));
const HrpLayout = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpLayout'));
const HrpDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpDashboardPage'));
const HrPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrPage'));
const FinancePage = lazyWithRetry(() => import('./pages/Hospital/Hrp/FinancePage'));
const MaterialPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/MaterialPage'));
const HrpEquipmentPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpEquipmentPage'));
const HrpCostPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpCostPage'));
const HrpStaffPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpStaffPage'));
const HrpAttendancePage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpAttendancePage'));
const HrpSalaryPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpSalaryPage'));
const HrpRevenuePage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpRevenuePage'));
const HrpExpensePage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpExpensePage'));
const HrpFinanceReportPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpFinanceReportPage'));
const HrpAdminDocsPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpAdminDocsPage'));
const ChargeDeskPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/ChargeDeskPage'));
const HrpMaterialInventoryPage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpMaterialInventoryPage'));
const HrpPurchasePage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpPurchasePage'));
const HrpWarehousePage = lazyWithRetry(() => import('./pages/Hospital/Hrp/HrpWarehousePage'));
const InsuranceLayout = lazyWithRetry(() => import('./pages/Hospital/Insurance/InsuranceLayout'));
const InsuranceDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Insurance/InsuranceDashboardPage'));
const SettlementPage = lazyWithRetry(() => import('./pages/Hospital/Insurance/SettlementPage'));
const AuditPage = lazyWithRetry(() => import('./pages/Hospital/Insurance/AuditPage'));
const RemotePage = lazyWithRetry(() => import('./pages/Hospital/Insurance/RemotePage'));
const InsuranceCatalogPage = lazyWithRetry(() => import('./pages/Hospital/Insurance/InsuranceCatalogPage'));
const InsuranceReportPage = lazyWithRetry(() => import('./pages/Hospital/Insurance/InsuranceReportPage'));
const InsurancePolicyPage = lazyWithRetry(() => import('./pages/Hospital/Insurance/InsurancePolicyPage'));
const TransfusionLayout = lazyWithRetry(() => import('./pages/Hospital/Transfusion/TransfusionLayout'));
const TransfusionDocsPage = lazyWithRetry(() => import('./pages/Hospital/Transfusion/TransfusionDocsPage'));
const BloodRequestPage = lazyWithRetry(() => import('./pages/Hospital/Transfusion/BloodRequestPage'));
const InfectionLayout = lazyWithRetry(() => import('./pages/Hospital/Infection/InfectionLayout'));
const InfectionDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Infection/InfectionDashboardPage'));
const SurveillancePage = lazyWithRetry(() => import('./pages/Hospital/Infection/SurveillancePage'));
const InfectionReportPage = lazyWithRetry(() => import('./pages/Hospital/Infection/ReportPage'));
const AntibioticPage = lazyWithRetry(() => import('./pages/Hospital/Infection/AntibioticPage'));
const InfectionOutbreakPage = lazyWithRetry(() => import('./pages/Hospital/Infection/InfectionOutbreakPage'));
const InfectionHandHygienePage = lazyWithRetry(() => import('./pages/Hospital/Infection/InfectionHandHygienePage'));
const TargetedSurveillancePage = lazyWithRetry(() => import('./pages/Hospital/Infection/TargetedSurveillancePage'));
const EnvironmentMonitorPage = lazyWithRetry(() => import('./pages/Hospital/Infection/EnvironmentMonitorPage'));
const TrainingPage = lazyWithRetry(() => import('./pages/Hospital/Infection/TrainingPage'));
const InfectionReportDocsPage = lazyWithRetry(() => import('./pages/Hospital/Infection/InfectionReportDocsPage'));
const InsuranceDocsPage = lazyWithRetry(() => import('./pages/Hospital/Insurance/InsuranceDocsPage'));
const MedicalRecordsLayout = lazyWithRetry(() => import('./pages/Hospital/MedicalRecords/MedicalRecordsLayout'));
const MedicalRecordsPage = lazyWithRetry(() => import('./pages/Hospital/MedicalRecords/MedicalRecordsPage'));
const MedicalRecordsDocsPage = lazyWithRetry(() => import('./pages/Hospital/MedicalRecords/MedicalRecordsDocsPage'));
const QualityControlPage = lazyWithRetry(() => import('./pages/Hospital/QualityControl/QualityControlPage'));
const OaLayout = lazyWithRetry(() => import('./pages/Hospital/Oa/OaLayout'));
const OaDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Oa/OaDashboardPage'));
const DocumentPage = lazyWithRetry(() => import('./pages/Hospital/Oa/DocumentPage'));
const OfficialDocPage = lazyWithRetry(() => import('./pages/Hospital/Oa/OfficialDocPage'));
const ContractPage = lazyWithRetry(() => import('./pages/Hospital/Oa/ContractPage'));
const AwardCertificatePage = lazyWithRetry(() => import('./pages/Hospital/Oa/AwardCertificatePage'));
const InviteLetterPage = lazyWithRetry(() => import('./pages/Hospital/Oa/InviteLetterPage'));
const ApprovalPage = lazyWithRetry(() => import('./pages/Hospital/Oa/ApprovalPage'));
const OaNoticePage = lazyWithRetry(() => import('./pages/Hospital/Oa/NoticePage'));
const OaAttendancePage = lazyWithRetry(() => import('./pages/Hospital/Oa/OaAttendancePage'));
const OaContactsPage = lazyWithRetry(() => import('./pages/Hospital/Oa/OaContactsPage'));
const AppointmentLayout = lazyWithRetry(() => import('./pages/Hospital/Appointment/AppointmentLayout'));
const AppointmentDashboardPage = lazyWithRetry(() => import('./pages/Hospital/Appointment/AppointmentDashboardPage'));
const AppointmentSchedulePage = lazyWithRetry(() => import('./pages/Hospital/Appointment/SchedulePage'));
const RecordsPage = lazyWithRetry(() => import('./pages/Hospital/Appointment/RecordsPage'));
const DoctorsPage = lazyWithRetry(() => import('./pages/Hospital/Appointment/DoctorsPage'));
const AppointmentStatsPage = lazyWithRetry(() => import('./pages/Hospital/Appointment/AppointmentStatsPage'));
const AppointmentPatientsPage = lazyWithRetry(() => import('./pages/Hospital/Appointment/PatientsPage'));
const AppointmentNoShowPage = lazyWithRetry(() => import('./pages/Hospital/Appointment/NoShowPage'));
const PortalConfigPage = lazyWithRetry(() => import('./pages/Hospital/Appointment/PortalConfigPage'));
const PortalAccountsPage = lazyWithRetry(() => import('./pages/Hospital/Appointment/PortalAccountsPage'));
const OutpatientWorkstationPage = lazyWithRetry(() => import('./pages/Hospital/Outpatient/OutpatientWorkstationPage'));
const KioskLayout = lazyWithRetry(() => import('./pages/Hospital/Kiosk/KioskLayout'));
const KioskHomePage = lazyWithRetry(() => import('./pages/Hospital/Kiosk/KioskHomePage'));
const KioskRegPage = lazyWithRetry(() => import('./pages/Hospital/Kiosk/KioskRegPage'));
const KioskPaymentPage = lazyWithRetry(() => import('./pages/Hospital/Kiosk/KioskPaymentPage'));
const KioskReportPage = lazyWithRetry(() => import('./pages/Hospital/Kiosk/KioskReportPage'));
const MobileHospitalLayout = lazyWithRetry(() => import('./pages/Hospital/MobileHospital/MobileHospitalLayout'));
const MhHomePage = lazyWithRetry(() => import('./pages/Hospital/MobileHospital/MhHomePage'));
const ConsultPage = lazyWithRetry(() => import('./pages/Hospital/MobileHospital/ConsultPage'));
const MobileReportPage = lazyWithRetry(() => import('./pages/Hospital/MobileHospital/ReportPage'));
const MhMessagePage = lazyWithRetry(() => import('./pages/Hospital/MobileHospital/MhMessagePage'));
const MhProfilePage = lazyWithRetry(() => import('./pages/Hospital/MobileHospital/MhProfilePage'));
const MedicalAffairsLayout = lazyWithRetry(() => import('./pages/Hospital/MedicalAffairs/MedicalAffairsLayout'));
const MedicalAffairsDocsPage = lazyWithRetry(() => import('./pages/Hospital/MedicalAffairs/MedicalAffairsDocsPage'));
const ResearchEthicsLayout = lazyWithRetry(() => import('./pages/Hospital/ResearchEthics/ResearchEthicsLayout'));
const ResearchEthicsDocsPage = lazyWithRetry(() => import('./pages/Hospital/ResearchEthics/ResearchEthicsDocsPage'));
const OrganTransplantLayout = lazyWithRetry(() => import('./pages/Hospital/OrganTransplant/OrganTransplantLayout'));
const OrganTransplantDocsPage = lazyWithRetry(() => import('./pages/Hospital/OrganTransplant/OrganTransplantDocsPage'));
const HospiceLayout = lazyWithRetry(() => import('./pages/Hospital/Hospice/HospiceLayout'));
const HospiceDocsPage = lazyWithRetry(() => import('./pages/Hospital/Hospice/HospiceDocsPage'));
const DaySurgeryLayout = lazyWithRetry(() => import('./pages/Hospital/DaySurgery/DaySurgeryLayout'));
const DaySurgeryDocsPage = lazyWithRetry(() => import('./pages/Hospital/DaySurgery/DaySurgeryDocsPage'));
const EquipmentLayout = lazyWithRetry(() => import('./pages/Hospital/Equipment/EquipmentLayout'));
const EquipmentDocsPage = lazyWithRetry(() => import('./pages/Hospital/Equipment/EquipmentDocsPage'));
const EmergencyMgmtLayout = lazyWithRetry(() => import('./pages/Hospital/EmergencyMgmt/EmergencyMgmtLayout'));
const EmergencyMgmtDocsPage = lazyWithRetry(() => import('./pages/Hospital/EmergencyMgmt/EmergencyMgmtDocsPage'));
const PathologyLayout = lazyWithRetry(() => import('./pages/Hospital/Pathology/PathologyLayout'));
const PathologyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Pathology/PathologyDocsPage'));
const GynecologyLayout = lazyWithRetry(() => import('./pages/Hospital/Gynecology/GynecologyLayout'));
const GynecologyDocsPage = lazyWithRetry(() => import('./pages/Hospital/Gynecology/GynecologyDocsPage'));
const HisLoginPage = lazyWithRetry(() => import('./pages/His/LoginPage'));
const HisUserManagementPage = lazyWithRetry(() => import('./pages/His/Platform/UserManagementPage'));

const PAGE_TITLE_MAP: Array<{ pattern: RegExp; title: string }> = [
  { pattern: /^\/$/, title: '心理测评' },
  { pattern: /^\/hospital$/, title: '医院导航' },
  { pattern: /^\/hospital\/inpatient-station$/, title: '住院工作站' },
  { pattern: /^\/assessment-home$/, title: '心理测评' },
  { pattern: /^\/assessment\/[^/]+$/, title: '心理测评' },
  { pattern: /^\/report\/[^/]+$/, title: '测评报告' },
  { pattern: /^\/admin\/login$/, title: '管理员登录' },
  { pattern: /^\/admin\/dashboard$/, title: '管理后台' },
  { pattern: /^\/admin\/records$/, title: '测评记录管理' },
  { pattern: /^\/admin\/records\//, title: '测评记录详情' },
  { pattern: /^\/admin\/tasks$/, title: '任务管理' },
  { pattern: /^\/admin\/settings$/, title: '系统设置' },
  { pattern: /^\/admin\/announcements$/, title: '公告管理' },
  { pattern: /^\/admin\/patients$/, title: '患者管理' },
  { pattern: /^\/admin\/assessment-codes$/, title: '测评码管理' },
  { pattern: /^\/admin\/clinic\/records$/, title: '门诊病历管理' },
  { pattern: /^\/encyclopedia$/, title: '心理百科' },
  { pattern: /^\/encyclopedia\//, title: '心理百科' },
  { pattern: /^\/medication$/, title: '用药指南' },
  { pattern: /^\/medication\//, title: '用药指南' },
  { pattern: /^\/clinic$/, title: '模拟门诊' },
  { pattern: /^\/clinic\/consult$/, title: '模拟门诊 - 病历编辑' },
  { pattern: /^\/clinic\/consult\//, title: '模拟门诊 - 病历编辑' },
  { pattern: /^\/clinic\/record\//, title: '模拟门诊 - 病历详情' },
  { pattern: /^\/clinic\/my-records$/, title: '模拟门诊 - 我的病历' },
  { pattern: /^\/clinic\/assessment-task$/, title: '模拟门诊 - 测评任务' },
  { pattern: /^\/clinic\/report-mail$/, title: '模拟门诊 - 测评结果发送' },
  { pattern: /^\/clinic\/self-check$/, title: '内部自检工具' },
  { pattern: /^\/clinic\//, title: '模拟门诊' },
  { pattern: /^\/task\//, title: '测评任务' },
  { pattern: /^\/smart-select$/, title: '智能推荐' },
  { pattern: /^\/smart-assess$/, title: '智能测评' },
  { pattern: /^\/smart-report$/, title: '智能测评报告' },
  { pattern: /^\/user\/login$/, title: '用户登录' },
  { pattern: /^\/user\/forgot-password$/, title: '忘记密码' },
  { pattern: /^\/user\/my-records$/, title: '我的测评' },
  { pattern: /^\/user\/profile$/, title: '个人中心' },
  { pattern: /^\/his\/login$/, title: 'HIS系统登录' },
  { pattern: /^\/his\/dashboard$/, title: 'HIS系统' },
  { pattern: /^\/his\/patients$/, title: '患者档案管理' },
  { pattern: /^\/his\/outpatient\/workstation$/, title: '门诊医生工作站' },
  { pattern: /^\/his\/outpatient\/records$/, title: '门诊病历' },
  { pattern: /^\/his\/outpatient\/triage$/, title: '分诊台' },
  { pattern: /^\/his\/inpatient\/admission$/, title: '入院登记' },
  { pattern: /^\/his\/inpatient\/list$/, title: '住院患者列表' },
  { pattern: /^\/his\/inpatient\/beds$/, title: '床位管理' },
  { pattern: /^\/his\/inpatient\/discharge$/, title: '出院办理' },
  { pattern: /^\/his\/inpatient\/transfer$/, title: '转科管理' },
  { pattern: /^\/his\/doctor\/orders$/, title: '医生医嘱' },
  { pattern: /^\/his\/doctor\/progress$/, title: '病程记录' },
  { pattern: /^\/his\/qc\/clinic-records$/, title: '病历质控管理' },
  { pattern: /^\/his\/nurse\/execute$/, title: '护士工作站 - 医嘱执行' },
  { pattern: /^\/his\/nurse\/vital$/, title: '护士工作站 - 生命体征' },
  { pattern: /^\/his\/nurse\/nursing$/, title: '护士工作站 - 护理记录' },
  { pattern: /^\/his\/nurse\/bedboard$/, title: '护士工作站 - 床头牌' },
  { pattern: /^\/his\/nurse\//, title: '护士工作站' },
  { pattern: /^\/his\/pharmacy\/inventory$/, title: '药房 - 库存管理' },
  { pattern: /^\/his\/pharmacy\/dispense$/, title: '药房 - 门诊发药' },
  { pattern: /^\/his\/pharmacy\/warehouse$/, title: '药库管理' },
  { pattern: /^\/his\/pharmacy\//, title: '药房管理' },
  { pattern: /^\/his\/cashier\/outpatient$/, title: '收费处 - 门诊收费' },
  { pattern: /^\/his\/cashier\/deposit$/, title: '收费处 - 预交金管理' },
  { pattern: /^\/his\/cashier\/daily-list$/, title: '收费处 - 日结清单' },
  { pattern: /^\/his\/cashier\/discharge-settle$/, title: '收费处 - 出院结算' },
  { pattern: /^\/his\/cashier\//, title: '收费管理' },
  { pattern: /^\/his\/exam\/lab$/, title: '检验科' },
  { pattern: /^\/his\/exam\/radiology$/, title: '放射科' },
  { pattern: /^\/his\/exam\/ultrasound$/, title: '超声科' },
  { pattern: /^\/his\/exam\/ecg$/, title: '心电图室' },
  { pattern: /^\/his\/exam\/endoscopy$/, title: '内镜中心' },
  { pattern: /^\/his\/exam\/pathology$/, title: '病理科' },
  { pattern: /^\/his\/exam\//, title: '检查检验' },
  { pattern: /^\/his\/platform\/audit-log$/, title: '系统管理 - 操作审计' },
  { pattern: /^\/his\/platform\/system-dict$/, title: '系统管理 - 数据字典' },
  { pattern: /^\/his\/platform\/announcement$/, title: '系统管理 - 公告管理' },
  { pattern: /^\/his\/platform\/user-management$/, title: '系统管理 - 用户管理' },
  { pattern: /^\/his\/platform\//, title: '系统管理' },
  { pattern: /^\/his\/basic\/department$/, title: '基础数据 - 科室管理' },
  { pattern: /^\/his\/basic\/drug-dict$/, title: '基础数据 - 药品字典' },
  { pattern: /^\/his\/basic\/treatment$/, title: '基础数据 - 诊疗项目' },
  { pattern: /^\/his\/basic\/bed-dict$/, title: '基础数据 - 床位字典' },
  { pattern: /^\/his\/basic\//, title: '基础数据' },
  { pattern: /^\/his\/emergency\/triage$/, title: '急诊分诊' },
  { pattern: /^\/his\/emergency\//, title: '急诊管理' },
  { pattern: /^\/his\/finance\/dashboard$/, title: '财务统计' },
  { pattern: /^\/his\/finance\//, title: '财务统计' },
  { pattern: /^\/his\/integration\/api-doc$/, title: '接口文档' },
  { pattern: /^\/his\/integration\/insurance-settle$/, title: '医保结算' },
  { pattern: /^\/his\/integration\/operation-log$/, title: '操作日志' },
  { pattern: /^\/his\/integration\/api-manage$/, title: 'API接口管理' },
  { pattern: /^\/his\/integration\//, title: '接口集成' },
  { pattern: /^\/his\/doctors$/, title: '医生管理' },
  { pattern: /^\/his\/nurses$/, title: '护士档案' },
  { pattern: /^\/his\/technicians$/, title: '医技档案' },
  { pattern: /^\/his\/records$/, title: '病历首页' },
  { pattern: /^\/his\//, title: 'HIS系统' },
  { pattern: /^\/hospital\/emr$/, title: 'EMR电子病历' },
  { pattern: /^\/hospital\/emr\/consent\/surgery$/, title: '手术知情同意书' },
  { pattern: /^\/hospital\/emr\/consent\/anesthesia$/, title: '麻醉知情同意书' },
  { pattern: /^\/hospital\/emr\/consent\/special$/, title: '特殊检查知情同意书' },
  { pattern: /^\/hospital\/emr\/consent\/self-pay$/, title: '自费项目知情同意书' },
  { pattern: /^\/hospital\/emr\/consent\/critical$/, title: '危重病人知情同意书' },
  { pattern: /^\/hospital\/emr\/consent\/involuntary$/, title: '非自愿住院治疗通知书' },
  { pattern: /^\/hospital\/emr\/consent\/narcotics$/, title: '麻精药品院外使用知情同意书' },
  { pattern: /^\/hospital\/emr\/dashboard$/, title: 'EMR电子病历 - 工作台' },
  { pattern: /^\/hospital\/emr\/outpatient$/, title: '门诊病历' },
  { pattern: /^\/hospital\/emr\/inpatient$/, title: '住院病历' },
  { pattern: /^\/hospital\/emr\/orders$/, title: 'EMR - 医嘱工作台' },
  { pattern: /^\/hospital\/emr\/workbench$/, title: 'EMR - 富文本编辑器' },
  { pattern: /^\/hospital\/emr\/quality-list$/, title: '病历质控' },
  { pattern: /^\/hospital\/emr\/quality-defect$/, title: '质控缺陷' },
  { pattern: /^\/hospital\/emr\/shift$/, title: '交班记录' },
  { pattern: /^\/hospital\/emr\/discussion$/, title: '疑难病例讨论' },
  { pattern: /^\/hospital\/emr\/transfer$/, title: '转科记录' },
  { pattern: /^\/hospital\/emr\/prescription$/, title: '处方管理' },
  { pattern: /^\/hospital\/emr\/consent\//, title: '知情同意书' },
  { pattern: /^\/hospital\/emr\//, title: 'EMR电子病历' },
  { pattern: /^\/hospital\/or\/dashboard$/, title: '手术麻醉系统' },
  { pattern: /^\/hospital\/or\/schedule$/, title: '手术排班' },
  { pattern: /^\/hospital\/or\/surgery-request$/, title: '手术申请' },
  { pattern: /^\/hospital\/or\/surgery-record$/, title: '手术记录' },
  { pattern: /^\/hospital\/or\/anesthesia$/, title: '麻醉记录' },
  { pattern: /^\/hospital\/or\/preop-visit$/, title: '术前访视' },
  { pattern: /^\/hospital\/or\//, title: '手术麻醉系统' },
  { pattern: /^\/hospital\/nis\/dashboard$/, title: 'NIS护理系统' },
  { pattern: /^\/hospital\/nis\/vital-signs$/, title: '护理 - 生命体征' },
  { pattern: /^\/hospital\/nis\/nursing-doc$/, title: '护理文书' },
  { pattern: /^\/hospital\/nis\/schedule$/, title: '护理排班' },
  { pattern: /^\/hospital\/nis\//, title: 'NIS护理系统' },
  { pattern: /^\/hospital\/lis\/dashboard$/, title: 'LIS检验系统' },
  { pattern: /^\/hospital\/lis\/report$/, title: '检验报告' },
  { pattern: /^\/hospital\/lis\//, title: 'LIS检验系统' },
  { pattern: /^\/hospital\/ris\/dashboard$/, title: 'RIS放射系统' },
  { pattern: /^\/hospital\/ris\/report$/, title: '放射报告' },
  { pattern: /^\/hospital\/ris\/appointment$/, title: '放射预约' },
  { pattern: /^\/hospital\/ris\//, title: 'RIS放射系统' },
  { pattern: /^\/hospital\/pacs\/dashboard$/, title: 'PACS影像系统' },
  { pattern: /^\/hospital\/pacs\/viewer$/, title: '影像浏览' },
  { pattern: /^\/hospital\/pacs\//, title: 'PACS影像系统' },
  { pattern: /^\/hospital\/icu\//, title: 'ICU重症系统' },
  { pattern: /^\/hospital\/pis\//, title: 'PIS药学系统' },
  { pattern: /^\/hospital\/hrp\//, title: 'HRP运营系统' },
  { pattern: /^\/hospital\/insurance\//, title: '医保管理系统' },
  { pattern: /^\/hospital\/infection\//, title: '院感管理系统' },
  { pattern: /^\/hospital\/oa\/contract/, title: 'OA办公系统 - 合同管理' },
  { pattern: /^\/hospital\/oa\/award/, title: 'OA办公系统 - 奖状生成器' },
  { pattern: /^\/hospital\/oa\//, title: 'OA办公系统' },
  { pattern: /^\/hospital\/appointment\//, title: '预约挂号系统' },
  { pattern: /^\/hospital\/kiosk\//, title: '自助服务系统' },
  { pattern: /^\/hospital\/mobile\//, title: '移动医院' },
  { pattern: /^\/hospital\//, title: '医院信息系统' },
];

const getPageTitle = (pathname: string): string => {
  for (const entry of PAGE_TITLE_MAP) {
    if (entry.pattern.test(pathname)) {
      return entry.title;
    }
  }
  return '奶龙国奶蛙市第一人民医院';
};

const RoutesComponent = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // app shell 首屏打点
  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.performance) {
      const start = (window as { __APP_START__?: number }).__APP_START__;
      if (typeof start === 'number') {
        const elapsed = performance.now() - start;
        logger.info(`[PageLoad] app-shell ready: ${elapsed.toFixed(0)}ms`);
      }
    }
  }, []);

  React.useEffect(() => {
    const pageTitle = getPageTitle(location.pathname);
    const fullTitle = `${pageTitle} - 奶龙国奶蛙市第一人民医院`;
    document.title = fullTitle;
    const timer = window.setTimeout(() => {
      document.title = fullTitle;
    }, 0);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  const errorFallback = (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-slate-200 p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6 text-amber-600" />
        </div>
        <h2 className="text-lg font-semibold text-slate-800 mb-2">页面加载遇到问题</h2>
        <p className="text-sm text-slate-500 mb-4">
          当前页面渲染时出现异常，已为您暂停加载。您可以返回首页继续使用其他功能。
        </p>
        <Button
          onClick={() => {
            navigate('/');
            window.location.reload();
          }}
          className="gap-2"
        >
          <Home className="w-4 h-4" />
          返回首页
        </Button>
      </div>
    </div>
  );

  /* 管理后台专用兜底：后台页面（看板/记录/任务等）出错时只在本区域提示并可重试，
     不让异常冒泡到平台容器（平台会弹“渲染加载失败”并白屏）。 */
  const adminFallback = (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6 text-amber-600" />
        </div>
        <h2 className="text-lg font-semibold text-slate-800 mb-2">后台页面加载失败</h2>
        <p className="text-sm text-slate-500 mb-4">
          多数是刚发布后浏览器还挂着旧分包，刷新一次即可恢复。
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button onClick={() => window.location.reload()} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            刷新重试
          </Button>
          <Button variant="outline" onClick={() => navigate('/')} className="gap-2">
            <Home className="w-4 h-4" />
            回到首页
          </Button>
        </div>
      </div>
    </div>
  );

  /* 免责声明只在“进入心理测评列表页”时弹一次；作答/填信息页不再弹 */
  const showDisclaimer = /^\/assessment-home$/.test(location.pathname)
    || /^\/assessment-batch\//.test(location.pathname);

  return (
    <ThemeProvider>
      {showDisclaimer && <DisclaimerModal />}
    <HisAuthProvider>
      <SiteGuard>
        <GlobalAppBar />
        <ErrorBoundary key={location.pathname} fallback={errorFallback}>
        <React.Suspense fallback={<PageLoader />}>
        <Routes>
      <Route path="portal" element={<PortalPage />} />
      <Route element={<Layout />}>
        <Route index element={<StaffIdGate><HomePage /></StaffIdGate>} />
        <Route path="doctor-intro" element={<DoctorIntroPage />} />
        <Route path="assessment-home" element={<StaffIdGate><HomePage /></StaffIdGate>} />
        <Route path="assessment-batch/:batchId" element={<AssessmentBatchPage />} />
        <Route path="assessment/:scaleKey" element={<AssessmentPage />} />
        <Route path="report/:recordId" element={<ReportPage />} />
        <Route path="report/combined" element={<CombinedReportPage />} />
      </Route>
      <Route path="user/login" element={<UserLoginPage />} />
      <Route path="user/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="user/my-records" element={<UserMyRecordsPage />} />
      <Route path="user/profile" element={<UserProfilePage />} />
      <Route path="admin/login" element={<AdminLoginPage />} />
      <Route path="admin" element={<AdminAuthGuard><ErrorBoundary key={location.pathname} fallback={adminFallback}><Outlet /></ErrorBoundary></AdminAuthGuard>}>
        <Route path="records" element={<AdminRecordsPage />} />
        <Route path="records/:id" element={<AdminReportPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="announcements" element={<AdminAnnouncementsPage />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="tasks" element={<AdminTasksPage />} />
        <Route path="tasks/:taskId/records/:participantKey" element={<AdminTaskReportPage />} />
        <Route path="patients" element={<AdminPatientManagePage />} />
        <Route path="assessment-codes" element={<AdminAssessmentCodesPage />} />
        <Route path="portal-requests" element={<AdminPortalRequestsPage />} />
        <Route path="clinic/records" element={<AdminClinicRecordsPage />} />
        <Route path="clinic/pending-assessments" element={<AdminPendingAssessmentsPage />} />
        <Route path="clinic/records/:id" element={<AdminClinicDetailPage />} />
      </Route>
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
        <Route path="clinic/consult/:editId" element={<ClinicConsultPage />} />
        <Route path="clinic/record/:id" element={<ClinicRecordPage />} />
        <Route path="clinic/my-records" element={<ClinicListPage />} />
        <Route path="clinic/assessment-task" element={<ClinicAssessmentTaskPage />} />
        <Route path="clinic/report-mail" element={<ClinicReportMailPage />} />
        <Route path="clinic/self-check" element={<SelfCheckPage />} />
        {/* 患者端作答走独立路由，不套医生端 Layout，也不会被患者端 hash 监听打回首页 */}
        <Route path="patient/assessment/:scaleKey" element={<AssessmentPage />} />
        <Route path="patient/*" element={<PatientPortalPage />} />
        {/* 医生端移动版：手机浏览器直接打开回图文消息，不套桌面端 Layout */}
        <Route path="doctor-mobile" element={<DoctorConsultMobilePage />} />
        <Route path="his/login" element={<HisLoginPage />} />
        <Route path="his" element={<HisAuthGuard><HisLayout /></HisAuthGuard>}>
          <Route index element={<HisDashboardPage />} />
          <Route path="dashboard" element={<HisDashboardPage />} />
          <Route path="inpatient" element={<InpatientListPage />} />
          <Route path="inpatient/admission" element={<AdmissionPage />} />
          <Route path="inpatient/beds" element={<BedsPage />} />
          <Route path="inpatient/discharge" element={<DischargePage />} />
          <Route path="inpatient/transfer" element={<TransferPage />} />
          <Route path="outpatient/workstation" element={<ClinicWorkstationPage />} />
          <Route path="outpatient/clinic-records" element={<ClinicRecordsPage />} />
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
          <Route path="qc/clinic-records" element={<ClinicQcPage />} />
          <Route path="record-home" element={<RecordHomePage />} />
          <Route path="documents" element={<DocumentRecordsPage />} />
          <Route path="doctors" element={<ModuleLoginGate moduleKey="doctor-admin" title="医生档案"><DoctorManagementPage /></ModuleLoginGate>} />
          <Route path="nurses" element={<NurseManagementPage />} />
          <Route path="technicians" element={<TechnicianManagementPage />} />
          <Route path="patients" element={<PatientManagementPage />} />
          {/* 平台安全 */}
          <Route path="platform/security" element={<HisSecurityPage />} />
          <Route path="platform/users" element={<HisUserManagementPage />} />
          <Route path="platform/audit-log" element={<AuditLogPage />} />
          <Route path="platform/system-dict" element={<SystemDictPage />} />
          <Route path="platform/announcement" element={<AnnouncementPage />} />
          {/* 基础数据 */}
          <Route path="basic-data" element={<BasicDataHomePage />} />
          <Route path="basic/departments" element={<DepartmentPage />} />
          <Route path="basic/drug-dict" element={<DrugDictPage />} />
          <Route path="basic/treatment" element={<TreatmentPage />} />
          <Route path="basic/bed-dict" element={<BedDictPage />} />
          {/* 门诊 */}
          <Route path="outpatient/triage" element={<TriagePage />} />
          <Route path="outpatient/prescription" element={<OutpatientPrescriptionHisPage />} />
          {/* 挂号收费 */}
          <Route path="registration" element={<HisRegistrationPage />} />
          {/* 药库管理 */}
          <Route path="pharmacy/warehouse" element={<WarehouseHomePage />} />
          <Route path="pharmacy/warehouse/inbound" element={<DrugInboundPage />} />
          <Route path="pharmacy/warehouse/outbound" element={<DrugOutboundPage />} />
          {/* 医技检查 */}
          <Route path="exam" element={<ExamHomePage />} />
          {/* 急诊管理 */}
          <Route path="emergency" element={<EmergencyHomePage />} />
          <Route path="emergency/triage" element={<EmergencyTriagePage />} />
          {/* 财务管理 */}
          <Route path="finance" element={<FinanceHomePage />} />
          <Route path="finance/dashboard" element={<FinanceDashboardPage />} />
          {/* 床位管理 */}
          <Route path="bed-management" element={<BedManagementPage />} />
          {/* HIS内电子病历入口 */}
          <Route path="emr-entry" element={<HisEmrEntryPage />} />
          {/* 手术管理 */}
          <Route path="surgery-management" element={<SurgeryManagementPage />} />
          {/* 邮件管理 */}
          <Route path="email/templates" element={<EmailTemplatesPage />} />
          <Route path="email/logs" element={<EmailLogsPage />} />
          <Route path="email/patients" element={<EmailPatientsPage />} />
          <Route path="email/rules" element={<EmailRulesPage />} />
          {/* 接口运维 */}
          <Route path="integration" element={<IntegrationHomePage />} />
          <Route path="integration/api-doc" element={<ApiDocPage />} />
          <Route path="integration/insurance" element={<InsuranceSettlePage />} />
          <Route path="integration/operation-log" element={<OperationLogPage />} />
          <Route path="integration/api-manage" element={<ApiManagePage />} />
        </Route>
        <Route path="hospital" element={<HisAuthGuard><Outlet /></HisAuthGuard>}>
          <Route index element={<HospitalNavPage />} />
          <Route path="outpatient" element={<OutpatientWorkstationPage />} />
          {/* 住院工作站独立板块：路由完全沿用旧版 /hospital/inpatient-station，页面复用 EMR 各文书 */}
          <Route path="inpatient-station" element={<InpatientStationLayout />}>
            <Route index element={<EmrWorkbenchPage />} />
            <Route path="doc-center" element={<EmrDocCenterPage />} />
            <Route path="admission" element={<AdmissionPage />} />
            <Route path="list" element={<InpatientEmrPage settingsMode />} />
            <Route path="beds" element={<BedsPage />} />
            <Route path="discharge" element={<DischargePage />} />
            <Route path="transfer" element={<TransferPage />} />
            <Route path="emr" element={<InpatientEmrPage />} />
            <Route path="course-record" element={<CourseRecordPage />} />
            <Route path="emr/first-course" element={<EmrFirstCoursePage />} />
            <Route path="emr/inpatient-record" element={<EmrInpatientRecordPage />} />
            <Route path="emr/preop-summary" element={<EmrPreopSummaryPage />} />
            <Route path="emr/surgery-note" element={<EmrSurgeryNotePage />} />
            <Route path="emr/postop-course" element={<EmrPostopCoursePage />} />
            <Route path="emr/discussion" element={<EmrDiscussionPage />} />
            <Route path="emr/shift" element={<EmrShiftPage />} />
            <Route path="emr/death-record" element={<EmrDeathRecordPage />} />
            <Route path="emr/daily-course" element={<EmrDailyCoursePage />} />
            <Route path="emr/rounds" element={<EmrRoundsPage />} />
            <Route path="emr/admission-note" element={<EmrAdmissionNotePage />} />
            <Route path="emr/discharge-summary" element={<EmrDischargeSummaryPage />} />
            <Route path="emr/discharge-diagnosis" element={<EmrDischargeDiagnosisPage />} />
            <Route path="emr/discharge-record" element={<EmrDischargeRecordPage />} />
            <Route path="emr/consultation-note" element={<EmrConsultationNotePage />} />
            <Route path="emr/record-home" element={<EmrRecordHomePage />} />
            <Route path="emr/consent/surgery" element={<ConsentSurgeryPage />} />
            <Route path="emr/consent/anesthesia" element={<ConsentAnesthesiaPage />} />
            <Route path="emr/consent/special" element={<ConsentSpecialPage />} />
            <Route path="emr/consent/self-pay" element={<ConsentSelfPayPage />} />
            <Route path="emr/consent/critical" element={<ConsentCriticalPage />} />
            <Route path="emr/consent/involuntary" element={<ConsentInvoluntaryPage />} />
            <Route path="emr/consent/narcotics" element={<ConsentNarcoticsPage />} />
            <Route path="orders" element={<EmrOrdersPage />} />
            <Route path="orders/long-term" element={<EmrLongTermOrdersPage />} />
            <Route path="orders/temporary" element={<EmrTemporaryOrdersPage />} />
            <Route path="orders/execution" element={<EmrOrderExecutionPage />} />
            <Route path="prescription" element={<EmrPrescriptionPage />} />
          </Route>
          <Route path="emr" element={<EmrLayout />}>
            <Route index element={<EmrDashboardPage />} />
            <Route path="dashboard" element={<EmrDashboardPage />} />
            <Route path="outpatient" element={<OutpatientEmrPage />} />
            <Route path="outpatient/new" element={<EmrOutpatientNewPage />} />
            <Route path="outpatient/list" element={<EmrOutpatientListPage />} />
            <Route path="outpatient/templates" element={<EmrOutpatientTemplatesPage />} />
            <Route path="inpatient" element={<InpatientEmrPage />} />
            <Route path="inpatient/admission" element={<EmrAdmissionNotePage />} />
            <Route path="inpatient/readmission" element={<EmrReadmissionPage />} />
            <Route path="inpatient/record" element={<EmrInpatientRecordPage />} />
            <Route path="inpatient/first-course" element={<EmrFirstCoursePage />} />
            <Route path="inpatient/preop-summary" element={<EmrPreopSummaryPage />} />
            <Route path="inpatient/postop-course" element={<EmrPostopCoursePage />} />
            <Route path="inpatient/daily-course" element={<EmrDailyCoursePage />} />
            <Route path="inpatient/rounds" element={<EmrRoundsPage />} />
            <Route path="inpatient/discussion" element={<EmrDiscussionPage />} />
            <Route path="inpatient/course-record" element={<CourseRecordPage />} />
            <Route path="inpatient/shift" element={<EmrShiftPage />} />
            <Route path="inpatient/transfer" element={<EmrTransferPage />} />
            <Route path="inpatient/surgery" element={<EmrSurgeryNotePage />} />
            <Route path="inpatient/anesthesia" element={<EmrAnesthesiaNotePage />} />
            <Route path="inpatient/discharge-summary" element={<EmrDischargeSummaryPage />} />
            <Route path="inpatient/death" element={<EmrDeathRecordPage />} />
            <Route path="inpatient/death-discussion" element={<EmrDeathDiscussionPage />} />
            <Route path="orders" element={<EmrOrdersPage />} />
            <Route path="orders/long-term" element={<EmrLongTermOrdersPage />} />
            <Route path="orders/temporary" element={<EmrTemporaryOrdersPage />} />
            <Route path="orders/prescription" element={<EmrPrescriptionPage />} />
            <Route path="orders/execution" element={<EmrOrderExecutionPage />} />
            <Route path="outpatient-prescription" element={<OutpatientPrescriptionPage />} />
            <Route path="consent/surgery" element={<ConsentSurgeryPage />} />
            <Route path="consent/anesthesia" element={<ConsentAnesthesiaPage />} />
            <Route path="consent/special" element={<ConsentSpecialPage />} />
            <Route path="consent/self-pay" element={<ConsentSelfPayPage />} />
            <Route path="consent/critical" element={<ConsentCriticalPage />} />
            <Route path="consent/involuntary" element={<ConsentInvoluntaryPage />} />
            <Route path="consent/narcotics" element={<ConsentNarcoticsPage />} />
            <Route path="outpatient-docs" element={<EmrOutpatientDocsPage />} />
            <Route path="outpatient-docs/:docId" element={<DocFormPage />} />
            <Route path="outpatient-docs/:docId/new" element={<DocFormPage />} />
            <Route path="outpatient-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="inpatient-docs" element={<EmrInpatientDocsPage />} />
            <Route path="inpatient-docs/:docId" element={<DocFormPage />} />
            <Route path="inpatient-docs/:docId/new" element={<DocFormPage />} />
            <Route path="inpatient-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="specialty-docs" element={<EmrSpecialtyDocsPage />} />
            <Route path="specialty-docs/:docId" element={<DocFormPage />} />
            <Route path="specialty-docs/:docId/new" element={<DocFormPage />} />
            <Route path="specialty-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="consent-docs" element={<EmrConsentDocsPage />} />
            <Route path="consent-docs/:docId" element={<DocFormPage />} />
            <Route path="consent-docs/:docId/new" element={<DocFormPage />} />
            <Route path="consent-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="orders-docs" element={<EmrOrdersDocsPage />} />
            <Route path="orders-docs/:docId" element={<DocFormPage />} />
            <Route path="orders-docs/:docId/new" element={<DocFormPage />} />
            <Route path="orders-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="center" element={<DocCenterPage />} />
            <Route path="center/:docId" element={<DocFormPage />} />
            <Route path="center/:docId/new" element={<DocFormPage />} />
            <Route path="center/:docId/:recordId" element={<DocFormPage />} />
            <Route path="workbench" element={<EmrWorkbenchPage />} />
          <Route path="quality/list" element={<QualityListPage />} />
            <Route path="quality/defect" element={<QualityDefectPage />} />
            <Route path="quality/archive" element={<QualityArchivePage />} />
            <Route path="quality/final" element={<QualityFinalPage />} />
            <Route path="consultation" element={<ConsultationPage />} />
            <Route path="search/patient" element={<EmrSearchPatientPage />} />
            <Route path="search/diagnosis" element={<EmrSearchDiagnosisPage />} />
            <Route path="search/department" element={<EmrSearchDepartmentPage />} />
            <Route path="templates" element={<TemplateListPage />} />
            <Route path="templates/new" element={<TemplateEditorPage />} />
            <Route path="templates/:templateId" element={<TemplateEditorPage />} />
          </Route>
          <Route path="lis" element={<LisLayout />}>
            <Route index element={<LisDashboardPage />} />
            <Route path="dashboard" element={<LisDashboardPage />} />
            <Route path="specimen" element={<SpecimenPage />} />
            <Route path="report" element={<LisReportPage />} />
            <Route path="qc" element={<QcPage />} />
            <Route path="query/history" element={<LisHistoryPage />} />
            <Route path="query/statistics" element={<LisStatisticsPage />} />
            <Route path="lab-reports" element={<LisLabReportsPage />} />
            <Route path="lab-reports/:docId" element={<DocFormPage />} />
            <Route path="lab-reports/:docId/new" element={<DocFormPage />} />
            <Route path="lab-reports/:docId/:recordId" element={<DocFormPage />} />
            <Route path="lab-qc-docs" element={<LisLabQcDocsPage />} />
            <Route path="lab-qc-docs/:docId" element={<DocFormPage />} />
            <Route path="lab-qc-docs/:docId/new" element={<DocFormPage />} />
            <Route path="lab-qc-docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="pacs" element={<PacsLayout />}>
            <Route index element={<PacsDashboardPage />} />
            <Route path="dashboard" element={<PacsDashboardPage />} />
            <Route path="study-list" element={<StudyListPage />} />
            <Route path="viewer" element={<ViewerPage />} />
            <Route path="report" element={<PacsReportPage />} />
            <Route path="imaging-reports" element={<PacsImagingReportsPage />} />
            <Route path="imaging-reports/:docId" element={<DocFormPage />} />
            <Route path="imaging-reports/:docId/new" element={<DocFormPage />} />
            <Route path="imaging-reports/:docId/:recordId" element={<DocFormPage />} />
            <Route path="pathology-docs" element={<PacsPathologyDocsPage />} />
            <Route path="pathology-docs/:docId" element={<DocFormPage />} />
            <Route path="pathology-docs/:docId/new" element={<DocFormPage />} />
            <Route path="pathology-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="contrast-docs" element={<PacsContrastDocsPage />} />
            <Route path="contrast-docs/:docId" element={<DocFormPage />} />
            <Route path="contrast-docs/:docId/new" element={<DocFormPage />} />
            <Route path="contrast-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="nuclear-med-docs" element={<PacsNuclearMedDocsPage />} />
            <Route path="nuclear-med-docs/:docId" element={<DocFormPage />} />
            <Route path="nuclear-med-docs/:docId/new" element={<DocFormPage />} />
            <Route path="nuclear-med-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="radiotherapy-docs" element={<PacsRadiotherapyDocsPage />} />
            <Route path="radiotherapy-docs/:docId" element={<DocFormPage />} />
            <Route path="radiotherapy-docs/:docId/new" element={<DocFormPage />} />
            <Route path="radiotherapy-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="endoscopy-docs" element={<PacsEndoscopyDocsPage />} />
            <Route path="endoscopy-docs/:docId" element={<DocFormPage />} />
            <Route path="endoscopy-docs/:docId/new" element={<DocFormPage />} />
            <Route path="endoscopy-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="cssd-docs" element={<PacsCssdDocsPage />} />
            <Route path="cssd-docs/:docId" element={<DocFormPage />} />
            <Route path="cssd-docs/:docId/new" element={<DocFormPage />} />
            <Route path="cssd-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="hbo-docs" element={<PacsHboDocsPage />} />
            <Route path="hbo-docs/:docId" element={<DocFormPage />} />
            <Route path="hbo-docs/:docId/new" element={<DocFormPage />} />
            <Route path="hbo-docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="ris" element={<RisLayout />}>
            <Route index element={<RisDashboardPage />} />
            <Route path="dashboard" element={<RisDashboardPage />} />
            <Route path="appointment" element={<RisAppointmentPage />} />
            <Route path="registration" element={<RegistrationPage />} />
            <Route path="report" element={<RisReportPage />} />
          </Route>
          <Route path="nis" element={<NisLayout />}>
            <Route index element={<NisDashboardPage />} />
            <Route path="dashboard" element={<NisDashboardPage />} />
            <Route path="patient-list" element={<NisPatientListPage />} />
            <Route path="order-execute" element={<OrderExecutePage />} />
            <Route path="nursing-doc" element={<NursingDocPage />} />
            <Route path="vital-signs" element={<NisVitalSignsPage />} />
            <Route path="nursing-docs" element={<NisNursingDocsPage />} />
            <Route path="nursing-docs/:docId" element={<DocFormPage />} />
            <Route path="nursing-docs/:docId/new" element={<DocFormPage />} />
            <Route path="nursing-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="schedule" element={<NisSchedulePage />} />
            <Route path="quality" element={<NisQualityPage />} />
            <Route path="performance" element={<NisPerformancePage />} />
          </Route>
          <Route path="or" element={<OrLayout />}>
            <Route index element={<OrDashboardPage />} />
            <Route path="dashboard" element={<OrDashboardPage />} />
            <Route path="schedule" element={<OrSchedulePage />} />
            <Route path="anesthesia" element={<AnesthesiaPage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="consumables" element={<ConsumablesPage />} />
            <Route path="rooms" element={<RoomsPage />} />
            <Route path="surgery-request" element={<SurgeryRequestPage />} />
            <Route path="surgery-requests" element={<SurgeryRequestPage />} />
            <Route path="preop-visit" element={<PreopVisitPage />} />
            <Route path="surgery-record" element={<SurgeryRecordPage />} />
            <Route path="pacu" element={<PacuPage />} />
            <Route path="surgery-docs" element={<OrSurgeryDocsPage />} />
            <Route path="surgery-docs/:docId" element={<DocFormPage />} />
            <Route path="surgery-docs/:docId/new" element={<DocFormPage />} />
            <Route path="surgery-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="statistics" element={<OrStatisticsPage />} />
          </Route>
          <Route path="icu" element={<IcuLayout />}>
            <Route index element={<IcuDashboardPage />} />
            <Route path="dashboard" element={<IcuDashboardPage />} />
            <Route path="monitor" element={<MonitorPage />} />
            <Route path="nursing" element={<IcuNursingPage />} />
            <Route path="orders" element={<IcuOrdersPage />} />
            <Route path="scores" element={<IcuScoresPage />} />
            <Route path="patients" element={<IcuPatientOverviewPage />} />
            <Route path="handover" element={<IcuHandoverPage />} />
            <Route path="infection" element={<IcuInfectionPage />} />
            <Route path="equipment" element={<IcuEquipmentPage />} />
            <Route path="docs" element={<IcuDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="pis" element={<PisLayout />}>
            <Route index element={<PisDashboardPage />} />
            <Route path="dashboard" element={<PisDashboardPage />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="dispense" element={<PisDispensePage />} />
            <Route path="inventory" element={<PisInventoryPage />} />
            <Route path="stocktake" element={<StocktakePage />} />
            <Route path="special" element={<SpecialPage />} />
            <Route path="drug-catalog" element={<DrugCatalogPage />} />
            <Route path="outpatient" element={<OutpatientPharmacyPage />} />
            <Route path="inpatient" element={<InpatientPharmacyPage />} />
            <Route path="report" element={<PisReportPage />} />
            <Route path="pharmacy-docs" element={<PisPharmacyDocsPage />} />
            <Route path="pharmacy-docs/:docId" element={<DocFormPage />} />
            <Route path="pharmacy-docs/:docId/new" element={<DocFormPage />} />
            <Route path="pharmacy-docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="hrp" element={<HrpLayout />}>
            <Route index element={<HrpDashboardPage />} />
            <Route path="dashboard" element={<HrpDashboardPage />} />
            <Route path="hr" element={<HrPage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="material" element={<MaterialPage />} />
            <Route path="inventory" element={<HrpMaterialInventoryPage />} />
            <Route path="purchase" element={<HrpPurchasePage />} />
            <Route path="warehouse" element={<HrpWarehousePage />} />
            <Route path="equipment" element={<HrpEquipmentPage />} />
            <Route path="cost" element={<HrpCostPage />} />
            <Route path="hr/staff" element={<HrpStaffPage />} />
            <Route path="hr/attendance" element={<HrpAttendancePage />} />
            <Route path="hr/salary" element={<HrpSalaryPage />} />
            <Route path="finance/revenue" element={<HrpRevenuePage />} />
            <Route path="finance/expense" element={<HrpExpensePage />} />
            <Route path="finance/report" element={<HrpFinanceReportPage />} />
            <Route path="admin-docs" element={<HrpAdminDocsPage />} />
            <Route path="admin-docs/:docId" element={<DocFormPage />} />
            <Route path="admin-docs/:docId/new" element={<DocFormPage />} />
            <Route path="admin-docs/:docId/:recordId" element={<DocFormPage />} />
            <Route path="charge-desk" element={<ChargeDeskPage />} />
          </Route>
          <Route path="insurance" element={<InsuranceLayout />}>
            <Route index element={<InsuranceDashboardPage />} />
            <Route path="dashboard" element={<InsuranceDashboardPage />} />
            <Route path="settlement" element={<SettlementPage />} />
            <Route path="audit" element={<AuditPage />} />
            <Route path="remote" element={<RemotePage />} />
            <Route path="catalog" element={<InsuranceCatalogPage />} />
            <Route path="report" element={<InsuranceReportPage />} />
            <Route path="policy" element={<InsurancePolicyPage />} />
            <Route path="docs" element={<InsuranceDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="records" element={<MedicalRecordsLayout />}>
            <Route index element={<MedicalRecordsPage />} />
            <Route path="docs" element={<MedicalRecordsDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="quality" element={<QualityControlPage />} />
          <Route path="infection" element={<InfectionLayout />}>
            <Route index element={<InfectionDashboardPage />} />
            <Route path="dashboard" element={<InfectionDashboardPage />} />
            <Route path="surveillance" element={<SurveillancePage />} />
            <Route path="report" element={<InfectionReportPage />} />
            <Route path="antibiotic" element={<AntibioticPage />} />
            <Route path="outbreak" element={<InfectionOutbreakPage />} />
            <Route path="hand-hygiene" element={<InfectionHandHygienePage />} />
            <Route path="targeted" element={<TargetedSurveillancePage />} />
            <Route path="environment" element={<EnvironmentMonitorPage />} />
            <Route path="training" element={<TrainingPage />} />
            <Route path="report-docs" element={<InfectionReportDocsPage />} />
            <Route path="report-docs/:docId" element={<DocFormPage />} />
            <Route path="report-docs/:docId/new" element={<DocFormPage />} />
            <Route path="report-docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="transfusion" element={<TransfusionLayout />}>
            <Route index element={<TransfusionDocsPage />} />
            <Route path="dashboard" element={<TransfusionDocsPage />} />
            <Route path="transfusion-docs" element={<TransfusionDocsPage />} />
            <Route path="blood-requests" element={<BloodRequestPage />} />
            <Route path="transfusion-docs/:docId" element={<DocFormPage />} />
            <Route path="transfusion-docs/:docId/new" element={<DocFormPage />} />
            <Route path="transfusion-docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="dialysis" element={<DialysisLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<DialysisDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="emergency" element={<EmergencyLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<EmergencyDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="obstetrics" element={<ObstetricsLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<ObstetricsDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="newborn" element={<NewbornLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<NewbornDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="dental" element={<DentalLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<DentalDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="ophthalmology" element={<OphthalmologyLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<OphthalmologyDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="rehab" element={<RehabLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<RehabDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="tcm" element={<TcmLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<TcmDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="nutrition" element={<NutritionLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<NutritionDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="psychology" element={<PsychologyLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<PsychologyDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="physical" element={<Navigate to="/hospital/physical-exam/docs" replace />} />
          <Route path="physical-exam" element={<PhysicalExamLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<PhysicalExamDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="oa" element={<OaLayout />}>
            <Route index element={<OaDashboardPage />} />
            <Route path="dashboard" element={<OaDashboardPage />} />
            <Route path="document" element={<DocumentPage />} />
            <Route path="official-doc" element={<OfficialDocPage />} />
            <Route path="contract" element={<ContractPage />} />
            <Route path="award" element={<AwardCertificatePage />} />
            <Route path="invite" element={<InviteLetterPage />} />
            <Route path="approval" element={<ApprovalPage />} />
            <Route path="notice" element={<OaNoticePage />} />
            <Route path="attendance" element={<OaAttendancePage />} />
            <Route path="contacts" element={<OaContactsPage />} />
          </Route>
          <Route path="appointment" element={<AppointmentLayout />}>
            <Route index element={<AppointmentDashboardPage />} />
            <Route path="dashboard" element={<AppointmentDashboardPage />} />
            <Route path="schedule" element={<AppointmentSchedulePage />} />
            <Route path="records" element={<RecordsPage />} />
            <Route path="doctors" element={<DoctorsPage />} />
            <Route path="stats" element={<AppointmentStatsPage />} />
            <Route path="patients" element={<AppointmentPatientsPage />} />
            <Route path="no-show" element={<AppointmentNoShowPage />} />
            <Route path="portal-config" element={<PortalConfigPage />} />
            <Route path="portal-accounts" element={<ModuleLoginGate moduleKey="portal-accounts" title="挂号端账号管理"><PortalAccountsPage /></ModuleLoginGate>} />
          </Route>
          <Route path="medical-affairs" element={<MedicalAffairsLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<MedicalAffairsDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="research-ethics" element={<ResearchEthicsLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<ResearchEthicsDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="organ-transplant" element={<OrganTransplantLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<OrganTransplantDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="hospice" element={<HospiceLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<HospiceDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="day-surgery" element={<DaySurgeryLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<DaySurgeryDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="equipment" element={<EquipmentLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<EquipmentDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="emergency-mgmt" element={<EmergencyMgmtLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<EmergencyMgmtDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="pathology" element={<PathologyLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<PathologyDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="gynecology" element={<GynecologyLayout />}>
            <Route index element={<Navigate to="docs" replace />} />
            <Route path="docs" element={<GynecologyDocsPage />} />
            <Route path="docs/:docId" element={<DocFormPage />} />
            <Route path="docs/:docId/new" element={<DocFormPage />} />
            <Route path="docs/:docId/:recordId" element={<DocFormPage />} />
          </Route>
          <Route path="kiosk" element={<KioskLayout />}>
            <Route index element={<KioskHomePage />} />
            <Route path="home" element={<KioskHomePage />} />
            <Route path="register" element={<KioskRegPage />} />
            <Route path="payment" element={<KioskPaymentPage />} />
            <Route path="report" element={<KioskReportPage />} />
          </Route>
          <Route path="mobile" element={<MobileHospitalLayout />}>
            <Route index element={<MhHomePage />} />
            <Route path="home" element={<MhHomePage />} />
            <Route path="consult" element={<ConsultPage />} />
            <Route path="report" element={<MobileReportPage />} />
            <Route path="message" element={<MhMessagePage />} />
            <Route path="profile" element={<MhProfilePage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
        </Routes>
        </React.Suspense>
        </ErrorBoundary>
      </SiteGuard>
    </HisAuthProvider>
    </ThemeProvider>
  );
};

export default RoutesComponent;

