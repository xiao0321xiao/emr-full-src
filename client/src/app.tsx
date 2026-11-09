import React from 'react';
import { Route, Routes, useNavigate, useLocation, Outlet, Navigate } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Button } from '@client/src/components/ui/button';
import { HOSPITAL_CN_NAME } from '@client/src/utils/hospital-constants';

import { ThemeProvider } from './contexts/ThemeContext';
import { checkAndClearOldData } from './utils/clear-stale-data';
import { getAllGlobalPatients } from './utils/patient-store';

checkAndClearOldData();
// 初始化全局患者存储（预设患者 + 从LEKE门诊迁移）
void getAllGlobalPatients();

import SiteGuard from './components/SiteGuard';
import AdminAuthGuard from './components/AdminAuthGuard';
import Layout from './components/Layout';
import HomePage from './pages/Home/HomePage';
import AssessmentPage from './pages/Assessment/AssessmentPage';
import ReportPage from './pages/Report/ReportPage';
import AdminLoginPage from './pages/Admin/AdminLoginPage';
import AdminRecordsPage from './pages/Admin/AdminRecordsPage';
import AdminReportPage from './pages/Admin/AdminReportPage';
import AdminSettingsPage from './pages/Admin/AdminSettingsPage';
import AdminEmailSettingsPage from './pages/Admin/AdminEmailSettingsPage';
import AdminAnnouncementsPage from './pages/Admin/AdminAnnouncementsPage';
import AdminDashboardPage from './pages/Admin/AdminDashboardPage';
import AdminTasksPage from './pages/Admin/AdminTasksPage';
import AdminTaskReportPage from './pages/Admin/AdminTaskReportPage';
import AdminClinicRecordsPage from './pages/Admin/AdminClinicRecordsPage';
import AdminClinicDetailPage from './pages/Admin/AdminClinicDetailPage';
import AdminPatientManagePage from './pages/Admin/AdminPatientManagePage';
import AdminEmailConfigPage from './pages/Admin/Email/AdminEmailConfigPage';
import AdminEmailRulesPage from './pages/Admin/Email/AdminEmailRulesPage';
import AdminEmailTemplatesPage from './pages/Admin/Email/AdminEmailTemplatesPage';
import AdminEmailLogsPage from './pages/Admin/Email/AdminEmailLogsPage';
import AdminEmailRecipientsPage from './pages/Admin/Email/AdminEmailRecipientsPage';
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
import DocumentRecordsPage from './pages/His/RecordHome/DocumentRecordsPage';
import ClinicWorkstationPage from './pages/His/Outpatient/ClinicWorkstationPage';
import ClinicRecordsPage from './pages/His/Outpatient/ClinicRecordsPage';
import ClinicQcPage from './pages/His/QualityControl/ClinicQcPage';
import DoctorManagementPage from './pages/His/DoctorManagementPage';
import NurseManagementPage from './pages/His/NurseManagementPage';
import TechnicianManagementPage from './pages/His/TechnicianManagementPage';
import PatientManagementPage from './pages/His/PatientManagementPage';
import AuditLogPage from './pages/His/Platform/AuditLogPage';
import SystemDictPage from './pages/His/Platform/SystemDictPage';
import AnnouncementPage from './pages/His/Platform/AnnouncementPage';
import DepartmentPage from './pages/His/BasicData/DepartmentPage';
import DrugDictPage from './pages/His/BasicData/DrugDictPage';
import TreatmentPage from './pages/His/BasicData/TreatmentPage';
import BedDictPage from './pages/His/BasicData/BedDictPage';
import TriagePage from './pages/His/Outpatient/TriagePage';
import WarehousePage from './pages/His/Pharmacy/WarehousePage';
import WarehouseHomePage from './pages/His/Pharmacy/WarehouseHomePage';
import DrugInboundPage from './pages/His/Pharmacy/DrugInboundPage';
import DrugOutboundPage from './pages/His/Pharmacy/DrugOutboundPage';
import EmergencyTriagePage from './pages/His/Emergency/TriagePage';
import GreenChannelPage from './pages/His/Emergency/GreenChannelPage';
import ObservationPage from './pages/His/Emergency/ObservationPage';
import FinanceDashboardPage from './pages/His/Finance/DashboardPage';
import FinanceHomePage from './pages/His/Finance/FinanceHomePage';
import ChargeManagementPage from './pages/His/Cashier/ChargeManagementPage';
import HisRegistrationPage from './pages/His/Cashier/RegistrationPage';
import IntegrationHomePage from './pages/His/Integration/IntegrationHomePage';
import BasicDataHomePage from './pages/His/BasicData/BasicDataHomePage';
import ExamHomePage from './pages/His/Exam/ExamHomePage';
import EmergencyHomePage from './pages/His/Emergency/EmergencyHomePage';
import OutpatientPrescriptionHisPage from './pages/His/Outpatient/OutpatientPrescriptionPage';
import HisEmrEntryPage from './pages/His/EmrEntryPage';
import BedManagementPage from './pages/His/Inpatient/BedManagementPage';
import SurgeryManagementPage from './pages/His/SurgeryManagementPage';
import HisSecurityPage from './pages/His/Platform/SecurityPage';
import ApiDocPage from './pages/His/Integration/ApiDocPage';
import InsuranceSettlePage from './pages/His/Integration/InsuranceSettlePage';
import OperationLogPage from './pages/His/Integration/OperationLogPage';
import UserLoginPage from './pages/User/UserLoginPage';
import ForgotPasswordPage from './pages/User/ForgotPasswordPage';
import UserMyRecordsPage from './pages/User/UserMyRecordsPage';
import UserProfilePage from './pages/User/ProfilePage';
import HospitalNavPage from './pages/Hospital/HospitalNavPage';
import EmrLayout from './pages/Hospital/Emr/EmrLayout';
import EmrDashboardPage from './pages/Hospital/Emr/EmrDashboardPage';
import OutpatientEmrPage from './pages/Hospital/Emr/OutpatientEmrPage';
import InpatientEmrPage from './pages/Hospital/Emr/InpatientEmrPage';
import EmrOrdersPage from './pages/Hospital/Emr/EmrOrdersPage';
import QualityListPage from './pages/Hospital/Emr/QualityListPage';
import QualityDefectPage from './pages/Hospital/Emr/QualityDefectPage';
import ConsentSurgeryPage from './pages/Hospital/Emr/ConsentSurgeryPage';
import ConsentAnesthesiaPage from './pages/Hospital/Emr/ConsentAnesthesiaPage';
import ConsentSpecialPage from './pages/Hospital/Emr/ConsentSpecialPage';
import ConsentSelfPayPage from './pages/Hospital/Emr/ConsentSelfPayPage';
import ConsentCriticalPage from './pages/Hospital/Emr/ConsentCriticalPage';
import EmrOutpatientNewPage from './pages/Hospital/Emr/EmrOutpatientNewPage';
import EmrOutpatientListPage from './pages/Hospital/Emr/EmrOutpatientListPage';
import TemplateListPage from './pages/Hospital/Emr/TemplateListPage';
import TemplateEditorPage from './pages/Hospital/Emr/TemplateEditorPage';

import EmrAdmissionNotePage from './pages/Hospital/Emr/EmrAdmissionNotePage';
import EmrReadmissionPage from './pages/Hospital/Emr/EmrReadmissionPage';
import EmrInpatientRecordPage from './pages/Hospital/Emr/EmrInpatientRecordPage';
import EmrFirstCoursePage from './pages/Hospital/Emr/EmrFirstCoursePage';
import EmrPreopSummaryPage from './pages/Hospital/Emr/EmrPreopSummaryPage';
import EmrPostopCoursePage from './pages/Hospital/Emr/EmrPostopCoursePage';
import EmrDailyCoursePage from './pages/Hospital/Emr/EmrDailyCoursePage';
import EmrRoundsPage from './pages/Hospital/Emr/EmrRoundsPage';
import EmrDiscussionPage from './pages/Hospital/Emr/EmrDiscussionPage';
import CourseRecordPage from './pages/Hospital/Emr/CourseRecordPage';
import EmrShiftPage from './pages/Hospital/Emr/EmrShiftPage';
import EmrTransferPage from './pages/Hospital/Emr/EmrTransferPage';
import EmrSurgeryNotePage from './pages/Hospital/Emr/EmrSurgeryNotePage';
import EmrAnesthesiaNotePage from './pages/Hospital/Emr/EmrAnesthesiaNotePage';
import EmrDischargeSummaryPage from './pages/Hospital/Emr/EmrDischargeSummaryPage';
import EmrDeathRecordPage from './pages/Hospital/Emr/EmrDeathRecordPage';
import EmrDeathDiscussionPage from './pages/Hospital/Emr/EmrDeathDiscussionPage';
import ConsentInvoluntaryPage from './pages/Hospital/Emr/ConsentInvoluntaryPage';
import ConsentNarcoticsPage from './pages/Hospital/Emr/ConsentNarcoticsPage';
import DocCenterPage from './pages/Hospital/Emr/DocCenterPage';
import DocFormPage from './pages/Hospital/Emr/DocFormPage';
import EmrOutpatientDocsPage from './pages/Hospital/Emr/EmrOutpatientDocsPage';
import EmrInpatientDocsPage from './pages/Hospital/Emr/EmrInpatientDocsPage';
import EmrPrintPage from './pages/Hospital/Emr/EmrPrintPage';
import EmrSpecialtyDocsPage from './pages/Hospital/Emr/EmrSpecialtyDocsPage';
import EmrConsentDocsPage from './pages/Hospital/Emr/EmrConsentDocsPage';
import EmrOrdersDocsPage from './pages/Hospital/Emr/EmrOrdersDocsPage';
import NisNursingDocsPage from './pages/Hospital/Nis/NisNursingDocsPage';
import OrSurgeryDocsPage from './pages/Hospital/Or/OrSurgeryDocsPage';
import EmrLongTermOrdersPage from './pages/Hospital/Emr/EmrLongTermOrdersPage';
import EmrTemporaryOrdersPage from './pages/Hospital/Emr/EmrTemporaryOrdersPage';
import EmrPrescriptionPage from './pages/Hospital/Emr/EmrPrescriptionPage';
import OutpatientPrescriptionPage from './pages/Hospital/Emr/OutpatientPrescriptionPage';
import EmrOrderExecutionPage from './pages/Hospital/Emr/EmrOrderExecutionPage';
import QualityArchivePage from './pages/Hospital/Emr/QualityArchivePage';
import QualityFinalPage from './pages/Hospital/Emr/QualityFinalPage';
import EmrSearchPatientPage from './pages/Hospital/Emr/EmrSearchPatientPage';
import EmrSearchDiagnosisPage from './pages/Hospital/Emr/EmrSearchDiagnosisPage';
import EmrSearchDepartmentPage from './pages/Hospital/Emr/EmrSearchDepartmentPage';
import ConsultationPage from './pages/Hospital/Emr/ConsultationPage';
import LisLayout from './pages/Hospital/Lis/LisLayout';
import LisDashboardPage from './pages/Hospital/Lis/LisDashboardPage';
import SpecimenPage from './pages/Hospital/Lis/SpecimenPage';
import LisReportPage from './pages/Hospital/Lis/ReportPage';
import QcPage from './pages/Hospital/Lis/QcPage';
import LisHistoryPage from './pages/Hospital/Lis/LisHistoryPage';
import LisStatisticsPage from './pages/Hospital/Lis/LisStatisticsPage';
import LisLabReportsPage from './pages/Hospital/Lis/LisLabReportsPage';
import LisLabQcDocsPage from './pages/Hospital/Lis/LisLabQcDocsPage';
import PacsLayout from './pages/Hospital/Pacs/PacsLayout';
import PacsDashboardPage from './pages/Hospital/Pacs/PacsDashboardPage';
import StudyListPage from './pages/Hospital/Pacs/StudyListPage';
import ViewerPage from './pages/Hospital/Pacs/ViewerPage';
import PacsReportPage from './pages/Hospital/Pacs/ReportPage';
import PacsImagingReportsPage from './pages/Hospital/Pacs/PacsImagingReportsPage';
import PacsPathologyDocsPage from './pages/Hospital/Pacs/PacsPathologyDocsPage';
import PacsContrastDocsPage from './pages/Hospital/Pacs/PacsContrastDocsPage';
import PacsNuclearMedDocsPage from './pages/Hospital/Pacs/PacsNuclearMedDocsPage';
import PacsRadiotherapyDocsPage from './pages/Hospital/Pacs/PacsRadiotherapyDocsPage';
import PacsEndoscopyDocsPage from './pages/Hospital/Pacs/PacsEndoscopyDocsPage';
import PacsCssdDocsPage from './pages/Hospital/Pacs/PacsCssdDocsPage';
import PacsHboDocsPage from './pages/Hospital/Pacs/PacsHboDocsPage';
import RisLayout from './pages/Hospital/Ris/RisLayout';
import RisDashboardPage from './pages/Hospital/Ris/RisDashboardPage';
import RisAppointmentPage from './pages/Hospital/Ris/AppointmentPage';
import RegistrationPage from './pages/Hospital/Ris/RegistrationPage';
import RisReportPage from './pages/Hospital/Ris/ReportPage';
import NisLayout from './pages/Hospital/Nis/NisLayout';
import NisDashboardPage from './pages/Hospital/Nis/NisDashboardPage';
import OrderExecutePage from './pages/Hospital/Nis/OrderExecutePage';
import NursingDocPage from './pages/Hospital/Nis/NursingDocPage';
import NisSchedulePage from './pages/Hospital/Nis/SchedulePage';
import NisPatientListPage from './pages/Hospital/Nis/NisPatientListPage';
import NisVitalSignsPage from './pages/Hospital/Nis/NisVitalSignsPage';
import NisQualityPage from './pages/Hospital/Nis/NisQualityPage';
import NisPerformancePage from './pages/Hospital/Nis/NisPerformancePage';
import OrLayout from './pages/Hospital/Or/OrLayout';
import OrDashboardPage from './pages/Hospital/Or/OrDashboardPage';
import OrSchedulePage from './pages/Hospital/Or/SchedulePage';
import AnesthesiaPage from './pages/Hospital/Or/AnesthesiaPage';
import BillingPage from './pages/Hospital/Or/BillingPage';
import ConsumablesPage from './pages/Hospital/Or/ConsumablesPage';
import RoomsPage from './pages/Hospital/Or/RoomsPage';
import SurgeryRequestPage from './pages/Hospital/Or/SurgeryRequestPage';
import PreopVisitPage from './pages/Hospital/Or/PreopVisitPage';
import SurgeryRecordPage from './pages/Hospital/Or/SurgeryRecordPage';
import PacuPage from './pages/Hospital/Or/PacuPage';
import OrStatisticsPage from './pages/Hospital/Or/OrStatisticsPage';
import IcuLayout from './pages/Hospital/Icu/IcuLayout';
import IcuDashboardPage from './pages/Hospital/Icu/IcuDashboardPage';
import MonitorPage from './pages/Hospital/Icu/MonitorPage';
import IcuNursingPage from './pages/Hospital/Icu/IcuNursingPage';
import IcuOrdersPage from './pages/Hospital/Icu/IcuOrdersPage';
import IcuScoresPage from './pages/Hospital/Icu/IcuScoresPage';
import IcuPatientOverviewPage from './pages/Hospital/Icu/IcuPatientOverviewPage';
import IcuHandoverPage from './pages/Hospital/Icu/IcuHandoverPage';
import IcuInfectionPage from './pages/Hospital/Icu/IcuInfectionPage';
import IcuEquipmentPage from './pages/Hospital/Icu/IcuEquipmentPage';
import IcuDocsPage from './pages/Hospital/Icu/IcuDocsPage';
import DialysisLayout from './pages/Hospital/Dialysis/DialysisLayout';
import DialysisDocsPage from './pages/Hospital/Dialysis/DialysisDocsPage';
import EmergencyLayout from './pages/Hospital/Emergency/EmergencyLayout';
import EmergencyDocsPage from './pages/Hospital/Emergency/EmergencyDocsPage';
import ObstetricsLayout from './pages/Hospital/Obstetrics/ObstetricsLayout';
import ObstetricsDocsPage from './pages/Hospital/Obstetrics/ObstetricsDocsPage';
import NewbornLayout from './pages/Hospital/Newborn/NewbornLayout';
import NewbornDocsPage from './pages/Hospital/Newborn/NewbornDocsPage';
import DentalLayout from './pages/Hospital/Dental/DentalLayout';
import DentalDocsPage from './pages/Hospital/Dental/DentalDocsPage';
import OphthalmologyLayout from './pages/Hospital/Ophthalmology/OphthalmologyLayout';
import OphthalmologyDocsPage from './pages/Hospital/Ophthalmology/OphthalmologyDocsPage';
import RehabLayout from './pages/Hospital/Rehab/RehabLayout';
import RehabDocsPage from './pages/Hospital/Rehab/RehabDocsPage';
import TcmLayout from './pages/Hospital/Tcm/TcmLayout';
import TcmDocsPage from './pages/Hospital/Tcm/TcmDocsPage';
import NutritionLayout from './pages/Hospital/Nutrition/NutritionLayout';
import NutritionDocsPage from './pages/Hospital/Nutrition/NutritionDocsPage';
import PsychologyLayout from './pages/Hospital/Psychology/PsychologyLayout';
import PsychologyDocsPage from './pages/Hospital/Psychology/PsychologyDocsPage';
import PhysicalExamLayout from './pages/Hospital/PhysicalExam/PhysicalExamLayout';
import PhysicalExamDocsPage from './pages/Hospital/PhysicalExam/PhysicalExamDocsPage';
import PisLayout from './pages/Hospital/Pis/PisLayout';
import PisDashboardPage from './pages/Hospital/Pis/PisDashboardPage';
import ReviewPage from './pages/Hospital/Pis/ReviewPage';
import PisDispensePage from './pages/Hospital/Pis/DispensePage';
import PisInventoryPage from './pages/Hospital/Pis/InventoryPage';
import StocktakePage from './pages/Hospital/Pis/StocktakePage';
import SpecialPage from './pages/Hospital/Pis/SpecialPage';
import DrugCatalogPage from './pages/Hospital/Pis/DrugCatalogPage';
import OutpatientPharmacyPage from './pages/Hospital/Pis/OutpatientPharmacyPage';
import InpatientPharmacyPage from './pages/Hospital/Pis/InpatientPharmacyPage';
import PisReportPage from './pages/Hospital/Pis/PisReportPage';
import PisPharmacyDocsPage from './pages/Hospital/Pis/PisPharmacyDocsPage';
import HrpLayout from './pages/Hospital/Hrp/HrpLayout';
import HrpDashboardPage from './pages/Hospital/Hrp/HrpDashboardPage';
import HrPage from './pages/Hospital/Hrp/HrPage';
import FinancePage from './pages/Hospital/Hrp/FinancePage';
import MaterialPage from './pages/Hospital/Hrp/MaterialPage';
import HrpEquipmentPage from './pages/Hospital/Hrp/HrpEquipmentPage';
import HrpCostPage from './pages/Hospital/Hrp/HrpCostPage';
import HrpStaffPage from './pages/Hospital/Hrp/HrpStaffPage';
import HrpAttendancePage from './pages/Hospital/Hrp/HrpAttendancePage';
import HrpSalaryPage from './pages/Hospital/Hrp/HrpSalaryPage';
import HrpRevenuePage from './pages/Hospital/Hrp/HrpRevenuePage';
import HrpExpensePage from './pages/Hospital/Hrp/HrpExpensePage';
import HrpFinanceReportPage from './pages/Hospital/Hrp/HrpFinanceReportPage';
import HrpAdminDocsPage from './pages/Hospital/Hrp/HrpAdminDocsPage';
import ChargeDeskPage from './pages/Hospital/Hrp/ChargeDeskPage';
import HrpMaterialInventoryPage from './pages/Hospital/Hrp/HrpMaterialInventoryPage';
import HrpPurchasePage from './pages/Hospital/Hrp/HrpPurchasePage';
import HrpWarehousePage from './pages/Hospital/Hrp/HrpWarehousePage';
import InsuranceLayout from './pages/Hospital/Insurance/InsuranceLayout';
import InsuranceDashboardPage from './pages/Hospital/Insurance/InsuranceDashboardPage';
import SettlementPage from './pages/Hospital/Insurance/SettlementPage';
import AuditPage from './pages/Hospital/Insurance/AuditPage';
import RemotePage from './pages/Hospital/Insurance/RemotePage';
import InsuranceCatalogPage from './pages/Hospital/Insurance/InsuranceCatalogPage';
import InsuranceReportPage from './pages/Hospital/Insurance/InsuranceReportPage';
import InsurancePolicyPage from './pages/Hospital/Insurance/InsurancePolicyPage';
import TransfusionLayout from './pages/Hospital/Transfusion/TransfusionLayout';
import TransfusionDocsPage from './pages/Hospital/Transfusion/TransfusionDocsPage';
import BloodRequestPage from './pages/Hospital/Transfusion/BloodRequestPage';
import InfectionLayout from './pages/Hospital/Infection/InfectionLayout';
import InfectionDashboardPage from './pages/Hospital/Infection/InfectionDashboardPage';
import SurveillancePage from './pages/Hospital/Infection/SurveillancePage';
import InfectionReportPage from './pages/Hospital/Infection/ReportPage';
import AntibioticPage from './pages/Hospital/Infection/AntibioticPage';
import InfectionOutbreakPage from './pages/Hospital/Infection/InfectionOutbreakPage';
import InfectionHandHygienePage from './pages/Hospital/Infection/InfectionHandHygienePage';
import TargetedSurveillancePage from './pages/Hospital/Infection/TargetedSurveillancePage';
import EnvironmentMonitorPage from './pages/Hospital/Infection/EnvironmentMonitorPage';
import TrainingPage from './pages/Hospital/Infection/TrainingPage';
import InfectionReportDocsPage from './pages/Hospital/Infection/InfectionReportDocsPage';
import InsuranceDocsPage from './pages/Hospital/Insurance/InsuranceDocsPage';
import MedicalRecordsLayout from './pages/Hospital/MedicalRecords/MedicalRecordsLayout';
import MedicalRecordsPage from './pages/Hospital/MedicalRecords/MedicalRecordsPage';
import MedicalRecordsDocsPage from './pages/Hospital/MedicalRecords/MedicalRecordsDocsPage';
import QualityControlPage from './pages/Hospital/QualityControl/QualityControlPage';
import OaLayout from './pages/Hospital/Oa/OaLayout';
import OaDashboardPage from './pages/Hospital/Oa/OaDashboardPage';
import DocumentPage from './pages/Hospital/Oa/DocumentPage';
import ApprovalPage from './pages/Hospital/Oa/ApprovalPage';
import OaNoticePage from './pages/Hospital/Oa/NoticePage';
import OaAttendancePage from './pages/Hospital/Oa/OaAttendancePage';
import OaContactsPage from './pages/Hospital/Oa/OaContactsPage';
import AppointmentLayout from './pages/Hospital/Appointment/AppointmentLayout';
import AppointmentDashboardPage from './pages/Hospital/Appointment/AppointmentDashboardPage';
import AppointmentSchedulePage from './pages/Hospital/Appointment/SchedulePage';
import RecordsPage from './pages/Hospital/Appointment/RecordsPage';
import DoctorsPage from './pages/Hospital/Appointment/DoctorsPage';
import AppointmentStatsPage from './pages/Hospital/Appointment/AppointmentStatsPage';
import AppointmentPatientsPage from './pages/Hospital/Appointment/PatientsPage';
import AppointmentNoShowPage from './pages/Hospital/Appointment/NoShowPage';
import KioskLayout from './pages/Hospital/Kiosk/KioskLayout';
import KioskHomePage from './pages/Hospital/Kiosk/KioskHomePage';
import KioskRegPage from './pages/Hospital/Kiosk/KioskRegPage';
import KioskPaymentPage from './pages/Hospital/Kiosk/KioskPaymentPage';
import KioskReportPage from './pages/Hospital/Kiosk/KioskReportPage';
import MobileHospitalLayout from './pages/Hospital/MobileHospital/MobileHospitalLayout';
import MhHomePage from './pages/Hospital/MobileHospital/MhHomePage';
import ConsultPage from './pages/Hospital/MobileHospital/ConsultPage';
import MobileReportPage from './pages/Hospital/MobileHospital/ReportPage';
import MhMessagePage from './pages/Hospital/MobileHospital/MhMessagePage';
import MhProfilePage from './pages/Hospital/MobileHospital/MhProfilePage';
import NotFound from './pages/NotFound/NotFound';
import MedicalAffairsLayout from './pages/Hospital/MedicalAffairs/MedicalAffairsLayout';
import MedicalAffairsDocsPage from './pages/Hospital/MedicalAffairs/MedicalAffairsDocsPage';
import ResearchEthicsLayout from './pages/Hospital/ResearchEthics/ResearchEthicsLayout';
import ResearchEthicsDocsPage from './pages/Hospital/ResearchEthics/ResearchEthicsDocsPage';
import OrganTransplantLayout from './pages/Hospital/OrganTransplant/OrganTransplantLayout';
import OrganTransplantDocsPage from './pages/Hospital/OrganTransplant/OrganTransplantDocsPage';
import HospiceLayout from './pages/Hospital/Hospice/HospiceLayout';
import HospiceDocsPage from './pages/Hospital/Hospice/HospiceDocsPage';
import DaySurgeryLayout from './pages/Hospital/DaySurgery/DaySurgeryLayout';
import DaySurgeryDocsPage from './pages/Hospital/DaySurgery/DaySurgeryDocsPage';
import EquipmentLayout from './pages/Hospital/Equipment/EquipmentLayout';
import EquipmentDocsPage from './pages/Hospital/Equipment/EquipmentDocsPage';
import EmergencyMgmtLayout from './pages/Hospital/EmergencyMgmt/EmergencyMgmtLayout';
import EmergencyMgmtDocsPage from './pages/Hospital/EmergencyMgmt/EmergencyMgmtDocsPage';
import PathologyLayout from './pages/Hospital/Pathology/PathologyLayout';
import PathologyDocsPage from './pages/Hospital/Pathology/PathologyDocsPage';
import GynecologyLayout from './pages/Hospital/Gynecology/GynecologyLayout';
import GynecologyDocsPage from './pages/Hospital/Gynecology/GynecologyDocsPage';
import { HisAuthProvider, HisAuthGuard } from './contexts/HisAuthContext';
import HisLoginPage from './pages/His/LoginPage';
import HisUserManagementPage from './pages/His/Platform/UserManagementPage';
import UnderConstructionPage from './pages/His/UnderConstructionPage';
import PortalPage from './pages/Portal/PortalPage';
import CodeEntryPage from './pages/AssessmentCode/CodeEntryPage';
import CodeVerifyPage from './pages/AssessmentCode/CodeVerifyPage';
import CodeAssessmentPage from './pages/AssessmentCode/CodeAssessmentPage';
import CodeReportPage from './pages/AssessmentCode/CodeReportPage';
import AssessmentCodeManagePage from './pages/AssessmentCode/AssessmentCodeManagePage';

const PAGE_TITLE_MAP: Array<{ pattern: RegExp; title: string }> = [
  { pattern: /^\/$/, title: '心理测评助手' },
  { pattern: /^\/assessment-home$/, title: '心理测评' },
  { pattern: /^\/assessment\/[^/]+$/, title: '心理测评' },
  { pattern: /^\/report\/[^/]+$/, title: '测评报告' },
  { pattern: /^\/admin\/login$/, title: '管理员登录' },
  { pattern: /^\/admin\/dashboard$/, title: '管理后台' },
  { pattern: /^\/admin\/records$/, title: '测评记录管理' },
  { pattern: /^\/admin\/records\//, title: '测评记录详情' },
  { pattern: /^\/admin\/tasks$/, title: '任务管理' },
  { pattern: /^\/admin\/settings$/, title: '系统设置' },
  { pattern: /^\/hospital\/email-settings$/, title: '邮件配置' },
  { pattern: /^\/hospital\/email\/config$/, title: '邮箱管理 - 邮件配置' },
  { pattern: /^\/hospital\/email\/rules$/, title: '邮箱管理 - 通知规则' },
  { pattern: /^\/hospital\/email\/templates$/, title: '邮箱管理 - 邮件模板' },
  { pattern: /^\/hospital\/email\/logs$/, title: '邮箱管理 - 发送记录' },
  { pattern: /^\/hospital\/email\/recipients$/, title: '邮箱管理 - 收件人管理' },
  { pattern: /^\/his\/email\/config$/, title: '邮箱管理 - 邮件配置' },
  { pattern: /^\/his\/email\/rules$/, title: '邮箱管理 - 通知规则' },
  { pattern: /^\/his\/email\/templates$/, title: '邮箱管理 - 邮件模板' },
  { pattern: /^\/his\/email\/logs$/, title: '邮箱管理 - 发送记录' },
  { pattern: /^\/his\/email\/recipients$/, title: '邮箱管理 - 收件人管理' },
  { pattern: /^\/admin\/announcements$/, title: '公告管理' },
  { pattern: /^\/admin\/patients$/, title: '患者管理' },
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
  { pattern: /^\/his\/emergency\/green-channel$/, title: '绿色通道' },
  { pattern: /^\/his\/emergency\/observation$/, title: '留观管理' },
  { pattern: /^\/his\/emergency\//, title: '急诊管理' },
  { pattern: /^\/his\/finance\/dashboard$/, title: '财务统计' },
  { pattern: /^\/his\/finance\//, title: '财务统计' },
  { pattern: /^\/his\/integration\/api-doc$/, title: '接口文档' },
  { pattern: /^\/his\/integration\/insurance-settle$/, title: '医保结算' },
  { pattern: /^\/his\/integration\/operation-log$/, title: '操作日志' },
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
  { pattern: /^\/hospital\/emr\/orders$/, title: 'EMR - 医嘱查询' },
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
  return HOSPITAL_CN_NAME;
};

const RoutesComponent = () => {
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    const pageTitle = getPageTitle(location.pathname);
    const fullTitle = `${pageTitle} - ${HOSPITAL_CN_NAME}`;
    document.title = fullTitle;
    const timer = window.setTimeout(() => {
      document.title = fullTitle;
    }, 0);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  // 路由切换：滚动回顶 + 清理残留的 dialog/drawer 等浮层
  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    // 关闭原生 <dialog>
    const nativeDialogs = document.querySelectorAll<HTMLDialogElement>('dialog[open]');
    nativeDialogs.forEach((d: HTMLDialogElement) => d.close());

    // 关闭所有 Radix Dialog / Drawer / Popover 等浮层
    // 通过派发 Escape 键事件触发 Radix 内置的关闭逻辑，一次性覆盖所有类型弹窗
    const openDialogs = document.querySelectorAll<HTMLElement>('[role="dialog"][data-state="open"]');
    if (openDialogs.length > 0) {
      const escEvent = new KeyboardEvent('keydown', {
        key: 'Escape',
        code: 'Escape',
        keyCode: 27,
        which: 27,
        bubbles: true,
        cancelable: true,
      });
      document.dispatchEvent(escEvent);
    }

    // 清除 Radix Popper 残留的内容层（含 DropdownMenu、Popover、Tooltip 等）
    const poppers = document.querySelectorAll<HTMLElement>('[data-radix-popper-content-wrapper]');
    poppers.forEach((el: HTMLElement) => {
      el.removeAttribute('data-state');
      el.style.display = 'none';
    });

    // 恢复 body 滚动锁定（Radix Dialog 会给 body 加 overflow: hidden）
    document.body.style.overflow = '';
    document.body.style.pointerEvents = '';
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
            navigate('/', { replace: true });
          }}
          className="gap-2"
        >
          <Home className="w-4 h-4" />
          返回首页
        </Button>
      </div>
    </div>
  );

  return (
    <ThemeProvider>
    <HisAuthProvider>
      <SiteGuard>
        <ErrorBoundary fallback={errorFallback} resetKeys={[location.pathname]}>
        <Routes key={location.key}>
      <Route path="portal" element={<PortalPage />} />
      <Route path="assessment-code" element={<CodeEntryPage />} />
      <Route path="assessment-code/:code/verify" element={<CodeVerifyPage />} />
      <Route path="assessment-code/:code/assess" element={<CodeAssessmentPage />} />
      <Route path="assessment-code/:code/report/:recordId" element={<CodeReportPage />} />
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="assessment-home" element={<HomePage />} />
        <Route path="assessment/:scaleKey" element={<AssessmentPage />} />
        <Route path="report/:recordId" element={<ReportPage />} />
      </Route>
      <Route path="user/login" element={<UserLoginPage />} />
      <Route path="user/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="user/my-records" element={<UserMyRecordsPage />} />
      <Route path="user/profile" element={<UserProfilePage />} />
      <Route path="admin/login" element={<AdminLoginPage />} />
      <Route path="admin" element={<AdminAuthGuard><Outlet /></AdminAuthGuard>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="records" element={<AdminRecordsPage />} />
        <Route path="records/:id" element={<AdminReportPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="announcements" element={<AdminAnnouncementsPage />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="tasks" element={<AdminTasksPage />} />
        <Route path="tasks/:taskId/records/:participantKey" element={<AdminTaskReportPage />} />
        <Route path="patients" element={<AdminPatientManagePage />} />
        <Route path="clinic/records" element={<AdminClinicRecordsPage />} />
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
          <Route path="doctors" element={<DoctorManagementPage />} />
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
          <Route path="emergency/green-channel" element={<GreenChannelPage />} />
          <Route path="emergency/observation" element={<ObservationPage />} />
          {/* 财务管理 */}
          <Route path="finance" element={<FinanceHomePage />} />
          <Route path="finance/dashboard" element={<FinanceDashboardPage />} />
          {/* 收费管理 */}
          <Route path="charge-management" element={<ChargeManagementPage />} />
          {/* 床位管理 */}
          <Route path="bed-management" element={<BedManagementPage />} />
          {/* HIS内电子病历入口 */}
          <Route path="emr-entry" element={<HisEmrEntryPage />} />
          {/* 手术管理 */}
          <Route path="surgery-management" element={<SurgeryManagementPage />} />
          {/* 邮箱管理 */}
          <Route path="email/config" element={<AdminEmailConfigPage />} />
          <Route path="email/rules" element={<AdminEmailRulesPage />} />
          <Route path="email/templates" element={<AdminEmailTemplatesPage />} />
          <Route path="email/logs" element={<AdminEmailLogsPage />} />
          <Route path="email/recipients" element={<AdminEmailRecipientsPage />} />
          {/* 接口运维 */}
          <Route path="integration" element={<IntegrationHomePage />} />
          <Route path="integration/api-doc" element={<ApiDocPage />} />
          <Route path="integration/insurance" element={<InsuranceSettlePage />} />
          <Route path="integration/operation-log" element={<OperationLogPage />} />
        </Route>
        <Route path="hospital" element={<HisAuthGuard><Outlet /></HisAuthGuard>}>
          <Route index element={<HospitalNavPage />} />
          <Route path="email-settings" element={<AdminEmailSettingsPage />} />
          <Route path="email/config" element={<AdminEmailConfigPage />} />
          <Route path="email/rules" element={<AdminEmailRulesPage />} />
          <Route path="email/templates" element={<AdminEmailTemplatesPage />} />
          <Route path="email/logs" element={<AdminEmailLogsPage />} />
          <Route path="email/recipients" element={<AdminEmailRecipientsPage />} />
          <Route path="emr" element={<EmrLayout />}>
            <Route index element={<EmrDashboardPage />} />
            <Route path="dashboard" element={<EmrDashboardPage />} />
            <Route path="outpatient" element={<OutpatientEmrPage />} />
            <Route path="outpatient/new" element={<EmrOutpatientNewPage />} />
            <Route path="outpatient/list" element={<EmrOutpatientListPage />} />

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
            <Route path="inpatient/print" element={<EmrPrintPage />} />
            <Route path="print" element={<Navigate to="inpatient/print" replace />} />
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
            <Route path="quality/list" element={<QualityListPage />} />
            <Route path="quality/defect" element={<QualityDefectPage />} />
            <Route path="quality/archive" element={<QualityArchivePage />} />
            <Route path="quality/final" element={<QualityFinalPage />} />
            <Route path="consultation" element={<ConsultationPage />} />
            <Route path="templates" element={<TemplateListPage />} />
            <Route path="templates/:templateId" element={<TemplateEditorPage />} />
            <Route path="search/patient" element={<EmrSearchPatientPage />} />
            <Route path="search/diagnosis" element={<EmrSearchDiagnosisPage />} />
            <Route path="search/department" element={<EmrSearchDepartmentPage />} />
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
            <Route path="assessment-codes" element={<AssessmentCodeManagePage />} />
          </Route>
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
        </ErrorBoundary>
      </SiteGuard>
    </HisAuthProvider>
    </ThemeProvider>
  );
};

export default RoutesComponent;
