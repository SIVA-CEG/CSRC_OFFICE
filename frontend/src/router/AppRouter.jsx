import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import LoginHub from '../pages/LoginHub';
import ProceedingsLogin from '../pages/ProceedingsLogin';
import RevenueLogin from '../pages/RevenueLogin';
import Dashboard from '../pages/Dashboard';


/* =======================
   TAPAL IMPORTS
======================= */
import TapalLogin       from '../pages/TapalLogin';
import TapalLayout      from '../../src_tapal/components/layout/Layout';
import TapalHome        from '../../src_tapal/pages/TapalHome';
import ProjectHome      from '../../src_tapal/pages/ProjectHome';
import EndorsementTapal from '../../src_tapal/pages/EndorsementTapal';
import SanctionTapal    from '../../src_tapal/pages/SanctionTapal';
import BillsTapal       from '../../src_tapal/pages/BillsTapal';
import RequestTapal     from '../../src_tapal/pages/RequestTapal';
import NewTapal         from '../../src_tapal/pages/NewTapal';
import AssignedTapal    from '../../src_tapal/pages/AssignedTapal';
import CompletedTapal   from '../../src_tapal/pages/CompletedTapal';
import TapalSearch      from '../../src_tapal/pages/TapalSearch';
import StaffApprovalTapal from '../../src_tapal/pages/StaffApprovalTapal';
import ProjectTransferTapal from '../../src_tapal/pages/ProjectTransferTapal';



/* =======================
   MASTER IMPORTS
======================= */
import MasterLayout    from '../pages/master/MasterLayout';
import Campus          from '../pages/master/Campus';
import Departments     from '../pages/master/Departments';
import Beneficiaries   from '../pages/master/Beneficiaries';
import Designation     from '../pages/master/Designation';
import Faculties       from '../pages/master/Faculties';
import UserActivation  from '../pages/master/UserActivation';
import PIRoles         from '../pages/master/PIRoles';
import Schemes         from '../pages/master/Schemes';

import UnderConstruction from '../components/UnderConstruction';
import MyTapals          from '../pages/tapal/MyTapals';


/* =======================
   ENDORSEMENT IMPORTS
======================= */
import EndorsementDashboard from '../pages/endorsement/EndorsementDashboard';
import NewRequests          from '../pages/endorsement/new-requests/NewRequests';
import Transferred          from '../pages/endorsement/transferred/Transferred';
import Completed            from '../pages/endorsement/completed/Completed';
import SearchEndorsements   from '../pages/endorsement/search/SearchEndorsements';
import NewEndorsementPage   from '../pages/endorsement/create/NewEndorsementPage';


/* =======================
   PROJECT IMPORTS
======================= */
import ProjectDashboard    from '../pages/projects/ProjectDashboard';
import FreshSanction       from '../pages/projects/FreshSanction';
import RenewalSanction     from '../pages/projects/RenewalSanction';
import ProjectRequestsPage from '../pages/projects/ProjectRequestPage';
import OfficeReappropriation from '../pages/projects/OfficeReappropriationPage';
import ProjectExtension    from '../pages/projects/OfficeProjectExtensionPage';
import ZBAClaims           from '../pages/projects/ZBAOfficePage';
import SearchProjects      from '../pages/projects/Search';
import Reports             from '../pages/projects/Reports';
import OfficeAdvanceSanctions from '../pages/projects/OfficeAdvanceSanctionsPage';

/* =======================
   PROJECT STAFF IMPORTS
======================= */
import OfficeApprovalsPage from '../pages/projects/OfficeApprovalPage';

/* =======================
   PROJECT TRANSFER IMPORTS
======================= */
import ProjectTransferRequests from '../pages/projects/ProjectTransferRequests';   // ← NEW

import { ProjectProvider } from '../pages/projects/ProjectContext';


/* =======================
   ACCOUNTS IMPORTS
======================= */

import AccountsLogin from '../pages/AccountsLogin';
import AccountsDashboard from '../../src_accounts/pages/Dashboard';
import Master from '../../src_accounts/pages/Master';
import Budget from '../../src_accounts/pages/Budget';
import Banking from '../../src_accounts/pages/banking/Banking';
import Bank from '../../src_accounts/pages/banking/bank/Bank';
import NewEntry from '../../src_accounts/pages/banking/bank/NewEntry';
import OriginalStatements from '../../src_accounts/pages/banking/bank/OriginalStatements';
import CurrentStatements from '../../src_accounts/pages/banking/bank/CurrentStatements';
import FundTransfer from '../../src_accounts/pages/banking/fundtransfer/FundTransfer';
import RevenueAccount from '../../src_accounts/pages/banking/fundtransfer/RevenueAccount';
import ProjectAccount from '../../src_accounts/pages/banking/fundtransfer/ProjectAccount';
import MOPRAccount from '../../src_accounts/pages/banking/fundtransfer/MOPRAccount';
import TTDFAccount from '../../src_accounts/pages/banking/fundtransfer/TTDFAccount';
import ConsultancyAccount from '../../src_accounts/pages/banking/fundtransfer/ConsultancyAccount';
import TECAccount from '../../src_accounts/pages/banking/fundtransfer/TECAccount';
import TAXAccount from '../../src_accounts/pages/banking/fundtransfer/TAXAccount';
import Receipts from '../../src_accounts/pages/receipts/Receipts';
import ProjectAc from '../../src_accounts/pages/receipts/ProjectAc';
import MOPRAc from '../../src_accounts/pages/receipts/MOPRAc';
import TTDFAc from '../../src_accounts/pages/receipts/TTDFAc';
import RevenueAc from '../../src_accounts/pages/receipts/RevenueAc';
import TaxAc from '../../src_accounts/pages/receipts/TaxAc';
import ReceiptAbstract from '../../src_accounts/pages/receipts/ReceiptAbstract';
import ReceiptLock from '../../src_accounts/pages/receipts/ReceiptLock';
import Payments from '../../src_accounts/pages/payments/Payments';
import RevenueAcP from '../../src_accounts/pages/payments/RevenueAc';
import ProjectAcP from '../../src_accounts/pages/payments/ProjectAc';
import MOPRAcP from '../../src_accounts/pages/payments/MOPRAc';
import TTDFAcP from '../../src_accounts/pages/payments/TTDFAc';
import TaxAcP from '../../src_accounts/pages/payments/TaxAc';
import BankClearance from '../../src_accounts/pages/payments/BankClearance';
import VoucherClearance from '../../src_accounts/pages/payments/VoucherClearance';
import VoucherProcessing from "../../src_accounts/pages/payments/VoucherProcessing";
import ReceiptAccounts from "../../src_accounts/pages/receipts/ReceiptAccounts"

import PaymentReport from "../../src_accounts/pages/payments/PaymentReports";
import StatementOfExpenditure from "../../src_accounts/pages/statementofexpenditure/StatementOfExpenditure";
import BRS from "../../src_accounts/pages/BRS/BRS";

/* ── Payment Reports (new hub under /accounts/payments) ── */
import PaymentProcessing from "../../src_accounts/pages/payments/PaymentProcessing";
import PaymentAbstract from "../../src_accounts/pages/payments/PaymentAbstract";
import Compilation from "../../src_accounts/pages/payments/Compilation";
import TDS from "../../src_accounts/pages/payments/TDS";
import TDSonGST from "../../src_accounts/pages/payments/TDSonGST";
import GST from "../../src_accounts/pages/payments/GST";


/* =======================
  ACCOUNTS MASTER IMPORTS
======================= */

import AccountsCampus          from '../../src_accounts/pages/master/Campus';
import AccountsDepartments     from '../../src_accounts/pages/master/Departments';
import AccountsBeneficiaries   from '../../src_accounts/pages/master/Beneficiaries';
import AccountsDesignation     from '../../src_accounts/pages/master/Designation';
import AccountsFaculties       from '../../src_accounts/pages/master/Faculties';
import AccountsUserActivation  from '../../src_accounts/pages/master/UserActivation';
import AccountsPIRoles         from '../../src_accounts/pages/master/PIRoles';
import AccountsSchemes         from '../../src_accounts/pages/master/Schemes';


/* =======================
  TSA REPORTS IMPORTS
======================= */

import TSAReports              from '../../src_accounts/pages/TSAReports/TSAReports';
import ReceiptsHub             from '../../src_accounts/pages/TSAReports/ReceiptsHub';
import AssgAbstract            from '../../src_accounts/pages/TSAReports/AssgAbstract';
import GeneralHub              from '../../src_accounts/pages/TSAReports/GeneralHub';
import PFMSAllocation          from '../../src_accounts/pages/TSAReports/PFMSAllocation';
import GeneralCompilation      from '../../src_accounts/pages/TSAReports/GeneralCompilation';
import PaymentsHub             from '../../src_accounts/pages/TSAReports/PaymentsHub';
import PaymentsAbstract        from '../../src_accounts/pages/TSAReports/PaymentsAbstract';
import PaymentsCompilation     from '../../src_accounts/pages/TSAReports/PaymentsCompilation';
import PaymentsUnderConstruction from '../../src_accounts/pages/TSAReports/PaymentsUnderConstruction';


import ProfilePage from '../components/ProfilePage';


import MonthWiseReceiptReport from "../../src_accounts/pages/receipts/MonthWiseReceiptReport";
import ReceiptReportView from "../../src_accounts/pages/receipts/ReceiptReportView";




/* =======================
   REVENUE IMPORTS
======================= */
import RevenueLayout        from '../../src_revenue/components/Layout/Layout';
import RevenueDashboard     from '../../src_revenue/pages/Dashboard/Dashboard';
import StaffDetails         from '../../src_revenue/pages/StaffDetails/StaffDetails';
import StaffSalary          from '../../src_revenue/pages/StaffSalary/StaffSalary';
import StaffOT              from '../../src_revenue/pages/StaffOT/StaffOT';
import PDF                  from '../../src_revenue/pages/PDF/PDFOfficeApprovalPage';
import DepartmentOverhead   from '../../src_revenue/pages/DepartmentOverhead/DepartmentOverhead';
import CSRCExpenditure      from '../../src_revenue/pages/CSRCExpenditure/CSRCExpenditure';


import StaffList from "../../src_revenue/pages/StaffDetails/StaffList";
import StaffNewAppointment from "../../src_revenue/pages/StaffDetails/StaffNewAppointment";
import StaffExtension      from "../../src_revenue/pages/StaffDetails/StaffExtension";
import StaffResignation    from "../../src_revenue/pages/StaffDetails/StaffResignation";

import SalaryStructure from '../../src_revenue/pages/StaffSalary/SalaryStructure';
import SanctionSalary from '../../src_revenue/pages/StaffSalary/SanctionSalary';
import SalaryReports from '../../src_revenue/pages/StaffSalary/SalaryReports';

import OTDetails from '../../src_revenue/pages/StaffOT/OTDetails';
import SanctionOT from '../../src_revenue/pages/StaffOT/SanctionOT';
import OTReports from '../../src_revenue/pages/StaffOT/OTReports';
import OTStructure from '../../src_revenue/pages/StaffOT/OTStructure';

import CategoryHome       from '../../src_revenue/pages/CSRCExpenditure/CategoryHome';
import AddEntry           from '../../src_revenue/pages/CSRCExpenditure/AddEntry';
import ViewEntries        from '../../src_revenue/pages/CSRCExpenditure/ViewEntries';


import LogisticsHome      from '../../src_revenue/pages/CSRCExpenditure/LogisticsHome';
import ServiceRegisterHome from '../../src_revenue/pages/CSRCExpenditure/ServiceRegisterHome';
import AddTrip            from '../../src_revenue/pages/CSRCExpenditure/AddTrip';
import ViewTrips          from '../../src_revenue/pages/CSRCExpenditure/ViewTrips';

import ServiceRegisterAddEntry from '../../src_revenue/pages/CSRCExpenditure/ServiceRegister/AddEntry';
import ServiceRegisterViewEntries from '../../src_revenue/pages/CSRCExpenditure/ServiceRegister/ViewEntries';

// add near other CSRC Expenditure imports:
import AMCRegisterHome from '../../src_revenue/pages/CSRCExpenditure/AMCRegister/AMCRegisterHome';
import AddAMC          from '../../src_revenue/pages/CSRCExpenditure/AMCRegister/AddAMC';
import ViewAMC          from '../../src_revenue/pages/CSRCExpenditure/AMCRegister/ViewAMC';









import ConsultancyLogin       from '../pages/ConsultancyLogin';
import ConsultancyLayout      from '../../src_consultancy/components/Layout/Layout';
import ConsultancyDashboard   from '../../src_consultancy/pages/Dashboard';

import AcceptanceFormsList        from '../../src_consultancy/pages/AcceptanceForms/AcceptanceFormsList';
import AcceptanceFormsTransferred from '../../src_consultancy/pages/AcceptanceForms/AcceptanceFormsTransferred';
import AcceptanceFormsCompleted   from '../../src_consultancy/pages/AcceptanceForms/AcceptanceFormsCompleted';

import ProformaInvoiceList        from '../../src_consultancy/pages/ProformaInvoice/ProformaInvoiceList';
import ProformaInvoiceTransferred from '../../src_consultancy/pages/ProformaInvoice/ProformaInvoiceTransferred';
import ProformaInvoiceCompleted   from '../../src_consultancy/pages/ProformaInvoice/ProformaInvoiceCompleted';

import PermissionsList        from '../../src_consultancy/pages/Permissions/PermissionsList';
import PermissionsTransferred from '../../src_consultancy/pages/Permissions/PermissionsTransferred';
import PermissionsCompleted   from '../../src_consultancy/pages/Permissions/PermissionsCompleted';

/* ── SANCTION PROCEEDINGS (Department / Centre) ── */
import DepartmentGenerateProceedingsList        from '../../src_consultancy/pages/SanctionProceedings/Department/DepartmentGenerateProceedingsList';
import DepartmentGenerateProceedingsTransferred from '../../src_consultancy/pages/SanctionProceedings/Department/DepartmentGenerateProceedingsTransferred';
import DepartmentGenerateProceedingsCompleted   from '../../src_consultancy/pages/SanctionProceedings/Department/DepartmentGenerateProceedingsCompleted';
import DepartmentSanctionBillList               from '../../src_consultancy/pages/SanctionProceedings/Department/DepartmentSanctionBillList';
import DepartmentSanctionBillTransferred        from '../../src_consultancy/pages/SanctionProceedings/Department/DepartmentSanctionBillTransferred';
import DepartmentSanctionBillCompleted          from '../../src_consultancy/pages/SanctionProceedings/Department/DepartmentSanctionBillCompleted';

import CentreGenerateProceedingsList            from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreGenerateProceedingsList';
import CentreGenerateProceedingsTransferred     from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreGenerateProceedingsTransferred';
import CentreGenerateProceedingsCompleted       from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreGenerateProceedingsCompleted';
import CentreSanctionBillList                   from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreSanctionBillList';
import CentreSanctionBillTransferred            from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreSanctionBillTransferred';
import CentreSanctionBillCompleted              from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreSanctionBillCompleted';
import CentreGeneratePCRList                    from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreGeneratePCRList';
import CentreGeneratePCRTransferred             from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreGeneratePCRTransferred';
import CentreGeneratePCRCompleted               from '../../src_consultancy/pages/SanctionProceedings/Centre/CentreGeneratePCRCompleted';
import CentrePCRProceedingsList                 from '../../src_consultancy/pages/SanctionProceedings/Centre/CentrePCRProceedingsList';
import CentrePCRProceedingsTransferred          from '../../src_consultancy/pages/SanctionProceedings/Centre/CentrePCRProceedingsTransferred';
import CentrePCRProceedingsCompleted            from '../../src_consultancy/pages/SanctionProceedings/Centre/CentrePCRProceedingsCompleted';



import TestingLogin    from '../pages/TestingLogin';
import TestingLayout    from '../../src_testing/components/Layout';
import TestingDashboard from '../../src_testing/pages/Dashboard';
import TestingFormsList from '../../src_testing/pages/FormsList';
import TestingFormDetail from '../../src_testing/pages/FormDetail';
import TestingDepartments from '../../src_testing/pages/Departments';
import TestingWorks       from '../../src_testing/pages/Works';
import TestingStaff       from '../../src_testing/pages/Staff';
import TestingReports     from '../../src_testing/pages/Reports';




import TrainingLogin   from '../pages/TrainingLogin';
import TrainingLayout        from '../../src_training/components/Layout';
import TrainingDashboard     from '../../src_training/pages/Dashboard';
import TrainingTrainings     from '../../src_training/pages/Trainings';
import TrainingRegistrations from '../../src_training/pages/Registrations';
import TrainingVerify        from '../../src_training/pages/Verify';
import TrainingProceedings   from '../../src_training/pages/Proceedings';
import TrainingCompleted     from '../../src_training/pages/CompletedProceedings';


import WorkshopsLogin  from '../pages/WorkshopsLogin';



export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/"                  element={<LoginHub />} />
        <Route path="/tapal-login"       element={<TapalLogin />} />
        <Route path="/proceedings-login" element={<ProceedingsLogin />} />
        <Route path="/revenue-login" element={<RevenueLogin />} />
        <Route path="/consultancy-login" element={<ConsultancyLogin />} />
        <Route path="/testing-login"   element={<TestingLogin />} />
        <Route path="/training-login"  element={<TrainingLogin />} />
        <Route path="/workshops-login" element={<WorkshopsLogin />} />
        <Route path="/dashboard"         element={<Dashboard />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* ── TAPAL MODULE (own layout, no backend for now) ── */}
        <Route path="/tapal" element={<TapalLayout counts={{ new: 0, assigned: 0, completed: 0 }} />}>
        <Route index element={<Navigate to="home" replace />} />
        <Route path="home"                 element={<TapalHome />} />
        <Route path="projects"             element={<ProjectHome />} />
        <Route path="projects/endorsement" element={<EndorsementTapal />} />
        <Route path="projects/sanction"    element={<SanctionTapal />} />
        <Route path="projects/project-transfer" element={<ProjectTransferTapal />} />  {/* ← NEW */}
        <Route path="projects/bills"       element={<BillsTapal />} />
        <Route path="projects/requests"       element={<RequestTapal />} />
        <Route path="projects/staff-approval" element={<StaffApprovalTapal />} />
        <Route path="legacy/new"           element={<NewTapal tapals={[]} />} />
        <Route path="legacy/assigned"      element={<AssignedTapal tapals={[]} />} />
        <Route path="legacy/completed"     element={<CompletedTapal tapals={[]} />} />
        <Route path="legacy/search"        element={<TapalSearch tapals={[]} />} />
      </Route>

        {/* ── MASTER ── */}
        <Route path="/master" element={<MasterLayout />}>
          <Route index element={<Navigate to="campus" replace />} />
          <Route path="campus"          element={<Campus />} />
          <Route path="departments"     element={<Departments />} />
          <Route path="beneficiaries"   element={<Beneficiaries />} />
          <Route path="designation"     element={<Designation />} />
          <Route path="faculties"       element={<Faculties />} />
          <Route path="user-activation" element={<UserActivation />} />
          <Route path="pi-roles"        element={<PIRoles />} />
          <Route path="schemes"         element={<Schemes />} />
        </Route>

        {/* ── MY TAPALS ── */}
        <Route path="/my-tapals" element={<MasterLayout />}>
          <Route index element={<Navigate to="new-internal" replace />} />
          <Route path="new-internal" element={<MyTapals defaultTab="new" />} />
          <Route path="assigned"     element={<MyTapals defaultTab="assigned" />} />
          <Route path="transfer"     element={<MyTapals defaultTab="transfer" />} />
          <Route path="completed"    element={<MyTapals defaultTab="completed" />} />
          <Route path="search"       element={<MyTapals defaultTab="search" />} />
        </Route>

        {/* ── ENDORSEMENTS ── */}
        <Route path="/endorsements" element={<MasterLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"    element={<EndorsementDashboard />} />
          <Route path="new-requests" element={<NewRequests />} />
          <Route path="Transferred"  element={<Transferred />} />
          <Route path="completed"    element={<Completed />} />
          <Route path="create"       element={<NewEndorsementPage />} />
          <Route path="search"       element={<SearchEndorsements />} />
        </Route>

        {/* ── PROJECTS ── */}
        <Route
          path="/projects"
          element={
            <ProjectProvider>
              <MasterLayout />
            </ProjectProvider>
          }
        >
          <Route index                         element={<ProjectDashboard />} />
          <Route path="fresh-sanction"         element={<FreshSanction />} />
          <Route path="renewal-sanction"       element={<RenewalSanction />} />
          <Route path="project-requests"       element={<ProjectRequestsPage />} />
          <Route path="office-reappropriation" element={<OfficeReappropriation />} />
          <Route path="project-extension"      element={<ProjectExtension />} />
          <Route path="office-advance-sanctions" element={<OfficeAdvanceSanctions />} />
          <Route path="zba-claims"             element={<ZBAClaims />} />
          <Route path="search"                 element={<SearchProjects />} />
          <Route path="reports"                element={<Reports />} />

          {/* ── PROJECT STAFF ── */}
          <Route path="staff-approvals"            element={<OfficeApprovalsPage />} />
          <Route path="staff-approvals/appointments" element={<OfficeApprovalsPage defaultView="appointments" />} />
          <Route path="staff-approvals/extensions"   element={<OfficeApprovalsPage defaultView="extensions" />} />

          {/* ── PROJECT TRANSFER ── */}
          <Route path="transfer-requests"          element={<ProjectTransferRequests />} />   {/* ← NEW */}
        </Route>

        {/* ── OTHER MODULES ── */}
        <Route path="/dst-inspire"         element={<UnderConstruction module="DST INSPIRE" />} />
        <Route path="/dst-inspire-faculty" element={<UnderConstruction module="DST INSPIRE Faculty" />} />
        <Route path="/women-scientist"     element={<UnderConstruction module="Women Scientist" />} />


        {/* ── ACCOUNTS ── */}

        <Route path="/accounts-login" element={<AccountsLogin />} />

        <Route path="/accounts" element={<AccountsDashboard />} />

        <Route path="/accounts/master" element={<Master />} />
        <Route path="/accounts/budget" element={<Budget />} />


        {/* Accounts Master */}
        <Route path="/accounts/master/campus" element={<AccountsCampus />} />
        <Route path="/accounts/master/departments" element={<AccountsDepartments />} />
        <Route path="/accounts/master/beneficiaries" element={<AccountsBeneficiaries />} />
        <Route path="/accounts/master/designation" element={<AccountsDesignation />} />
        <Route path="/accounts/master/faculties" element={<AccountsFaculties />} />
        <Route path="/accounts/master/user-activation" element={<AccountsUserActivation />} />
        <Route path="/accounts/master/pi-roles" element={<AccountsPIRoles />} />
        <Route path="/accounts/master/schemes" element={<AccountsSchemes />} />


        {/* Banking */}
        <Route path="/accounts/banking" element={<Banking />} />
        <Route path="/accounts/banking/bank" element={<Bank />} />
        <Route path="/accounts/banking/bank/new-entry" element={<NewEntry />} />
        <Route path="/accounts/banking/bank/original-statements" element={<OriginalStatements />} />
        <Route path="/accounts/banking/bank/current-statements" element={<CurrentStatements />} />

        <Route path="/accounts/banking/fund-transfer" element={<FundTransfer />} />
        <Route path="/accounts/banking/fund-transfer/revenue-account" element={<RevenueAccount />} />
        <Route path="/accounts/banking/fund-transfer/project-account" element={<ProjectAccount />} />
        <Route path="/accounts/banking/fund-transfer/mopr-account" element={<MOPRAccount />} />
        <Route path="/accounts/banking/fund-transfer/ttdf-account" element={<TTDFAccount />} />
        <Route path="/accounts/banking/fund-transfer/consultancy-account" element={<ConsultancyAccount />} />
        <Route path="/accounts/banking/fund-transfer/tec-account" element={<TECAccount />} />
        <Route path="/accounts/banking/fund-transfer/tax-account" element={<TAXAccount />} />

        {/* Receipts */}
        <Route path="/accounts/receipts" element={<Receipts />} />
        <Route path="/accounts/receipts/receipts-accounts" element={<ReceiptAccounts />} />
        <Route path="/accounts/receipts/project-account"   element={<ProjectAc />} />
        <Route path="/accounts/receipts/mopr-account"      element={<MOPRAc />} />
        <Route path="/accounts/receipts/ttdf-account"      element={<TTDFAc />} />
        <Route path="/accounts/receipts/revenue-account"   element={<RevenueAc />} />
        <Route path="/accounts/receipts/tax-account"       element={<TaxAc />} />
        <Route path="/accounts/receipts/receipt-abstract"  element={<ReceiptAbstract />} />
        <Route path="/accounts/receipts/month-wise-report" element={<MonthWiseReceiptReport />} />
        <Route path="/accounts/receipts/report/:id"        element={<ReceiptReportView />} />

        {/* Payments */}
        <Route path="/accounts/payments"                      element={<Payments />} />
        <Route path="/accounts/payments/voucher-processing"   element={<VoucherProcessing />} />
        <Route path="/accounts/payments/revenue-account"      element={<RevenueAcP />} />
        <Route path="/accounts/payments/project-account"      element={<ProjectAcP />} />
        <Route path="/accounts/payments/mopr-account"         element={<MOPRAcP />} />
        <Route path="/accounts/payments/ttdf-account"         element={<TTDFAcP />} />
        <Route path="/accounts/payments/tax-account"          element={<TaxAcP />} />
        <Route path="/accounts/payments/bank-clearance"       element={<BankClearance />} />
        <Route path="/accounts/payments/voucher-clearance"    element={<VoucherClearance />} />
        <Route path="/accounts/payments/payment-report"       element={<PaymentReport />} />

        {/* Payments → Payment Reports hub (new) */}
        <Route path="/accounts/payments/reports"               element={<PaymentProcessing />} />
        <Route path="/accounts/payments/abstract"               element={<PaymentAbstract />} />
        <Route path="/accounts/payments/compilation"            element={<Compilation />} />
        <Route path="/accounts/payments/tds"                    element={<TDS />} />
        <Route path="/accounts/payments/tds-on-gst"              element={<TDSonGST />} />
        <Route path="/accounts/payments/gst"                    element={<GST />} />

        <Route path="/accounts/brs"                        element={<BRS />} />
        <Route path="/accounts/statement-of-expenditure"   element={<StatementOfExpenditure />} />


        {/* ── TSA REPORTS ── */}
        <Route path="/accounts/tsa-reports"                                   element={<TSAReports />} />

        {/* Receipts */}
        <Route path="/accounts/tsa-reports/receipts"                          element={<ReceiptsHub />} />
        <Route path="/accounts/tsa-reports/receipts/assg-abstract"            element={<AssgAbstract />} />

        {/* General */}
        <Route path="/accounts/tsa-reports/general"                           element={<GeneralHub />} />
        <Route path="/accounts/tsa-reports/general/pfms-allocation"           element={<PFMSAllocation />} />
        <Route path="/accounts/tsa-reports/general/compilation"               element={<GeneralCompilation />} />

        {/* Payments */}
        <Route path="/accounts/tsa-reports/payments"                          element={<PaymentsHub />} />
        <Route path="/accounts/tsa-reports/payments/abstract"                 element={<PaymentsAbstract />} />
        <Route path="/accounts/tsa-reports/payments/compilation"              element={<PaymentsCompilation />} />
        <Route path="/accounts/tsa-reports/payments/university-overhead"      element={<PaymentsUnderConstruction module="University Overhead" />} />
        <Route path="/accounts/tsa-reports/payments/csrc-overhead"            element={<PaymentsUnderConstruction module="CSRC Overhead" />} />
        <Route path="/accounts/tsa-reports/payments/dept-overhead"            element={<PaymentsUnderConstruction module="Department Overhead" />} />
        <Route path="/accounts/tsa-reports/payments/pdf-ac"                   element={<PaymentsUnderConstruction module="PDF A/C" />} />



       <Route path="/revenue" element={<RevenueLayout />}>
      <Route index element={<RevenueDashboard />} />
      <Route path="staff"                element={<StaffDetails />} />
      <Route path="staff/list"           element={<StaffList />} />
      <Route path="staff/appointment"    element={<StaffNewAppointment />} />
      <Route path="staff/extension"      element={<StaffExtension />} />
      <Route path="staff/resignation"    element={<StaffResignation />} />
      <Route path="staff-salary"         element={<StaffSalary />} />
      <Route path="staff-salary" element={<StaffSalary />} />
      <Route path="staff-salary/structure" element={<SalaryStructure />} />
      <Route path="staff-salary/sanction" element={<SanctionSalary />} />
      <Route path="staff-salary/reports" element={<SalaryReports />} />
      <Route path="staff-ot"             element={<StaffOT />} />
<Route path="staff-ot/structure"   element={<OTStructure />} />
<Route path="staff-ot/details"     element={<OTDetails />} />
<Route path="staff-ot/sanction"    element={<SanctionOT />} />
<Route path="staff-ot/reports"     element={<OTReports />} />
      <Route path="pdf"                  element={<PDF />} />
      <Route path="department-overhead"  element={<DepartmentOverhead />} />
      {/* CSRC Expenditure — Stock Registers */}
<Route path="csrc-expenditure" element={<CSRCExpenditure />} />

<Route path="csrc-expenditure/non-consumables"
       element={<CategoryHome category="non_consumables" />} />
<Route path="csrc-expenditure/non-consumables/add"
       element={<AddEntry category="non_consumables" />} />
<Route path="csrc-expenditure/non-consumables/view"
       element={<ViewEntries category="non_consumables" />} />

<Route path="csrc-expenditure/consumables"
       element={<CategoryHome category="consumables" />} />
<Route path="csrc-expenditure/consumables/add"
       element={<AddEntry category="consumables" />} />
<Route path="csrc-expenditure/consumables/view"
       element={<ViewEntries category="consumables" />} />

{/* Logistics Register */}
<Route
  path="csrc-expenditure/logistics"
  element={<LogisticsHome />}
/>

<Route path="csrc-expenditure/logistics/:vehicleId/add" element={<AddTrip />} />
<Route path="csrc-expenditure/logistics/:vehicleId/view" element={<ViewTrips />} />

{/* Service Register */}
<Route
  path="csrc-expenditure/service-register"
  element={<ServiceRegisterHome />}
/>

<Route path="csrc-expenditure/service-register/add" element={<ServiceRegisterAddEntry />} />
<Route path="csrc-expenditure/service-register/view" element={<ServiceRegisterViewEntries />} />

{/* AMC Register */}
<Route path="csrc-expenditure/amc-register" element={<AMCRegisterHome />} />
<Route path="csrc-expenditure/amc-register/view" element={<ViewAMC />} />
<Route path="csrc-expenditure/amc-register/:itemId/add" element={<AddAMC />} />


    </Route>


    <Route path="/consultancy-login" element={<ConsultancyLogin />} />

<Route path="/consultancy-office" element={<ConsultancyLayout />}>
  <Route index element={<ConsultancyDashboard />} />

  <Route path="acceptance-forms/list"        element={<AcceptanceFormsList />} />
  <Route path="acceptance-forms/transferred" element={<AcceptanceFormsTransferred />} />
  <Route path="acceptance-forms/completed"   element={<AcceptanceFormsCompleted />} />

  <Route path="proforma-invoices/list"        element={<ProformaInvoiceList />} />
  <Route path="proforma-invoices/transferred" element={<ProformaInvoiceTransferred />} />
  <Route path="proforma-invoices/completed"   element={<ProformaInvoiceCompleted />} />

  <Route path="permissions/list"        element={<PermissionsList />} />
  <Route path="permissions/transferred" element={<PermissionsTransferred />} />
  <Route path="permissions/completed"   element={<PermissionsCompleted />} />

{/* Department — Generate Proceedings */}
  <Route path="proceedings-department/generate/list"        element={<DepartmentGenerateProceedingsList />} />
  <Route path="proceedings-department/generate/transferred" element={<DepartmentGenerateProceedingsTransferred />} />
  <Route path="proceedings-department/generate/completed"   element={<DepartmentGenerateProceedingsCompleted />} />
  {/* Department — Sanction Proceedings & Bill */}
  <Route path="proceedings-department/sanction-bill/list"        element={<DepartmentSanctionBillList />} />
  <Route path="proceedings-department/sanction-bill/transferred" element={<DepartmentSanctionBillTransferred />} />
  <Route path="proceedings-department/sanction-bill/completed"   element={<DepartmentSanctionBillCompleted />} />

  {/* Centre — Generate Proceedings */}
  <Route path="proceedings-centre/generate/list"        element={<CentreGenerateProceedingsList />} />
  <Route path="proceedings-centre/generate/transferred" element={<CentreGenerateProceedingsTransferred />} />
  <Route path="proceedings-centre/generate/completed"   element={<CentreGenerateProceedingsCompleted />} />
  {/* Centre — Sanction Proceedings & Bill */}
  <Route path="proceedings-centre/sanction-bill/list"        element={<CentreSanctionBillList />} />
  <Route path="proceedings-centre/sanction-bill/transferred" element={<CentreSanctionBillTransferred />} />
  <Route path="proceedings-centre/sanction-bill/completed"   element={<CentreSanctionBillCompleted />} />
  {/* Centre — Generate PCR Proceedings */}
  <Route path="proceedings-centre/generate-pcr/list"        element={<CentreGeneratePCRList />} />
  <Route path="proceedings-centre/generate-pcr/transferred" element={<CentreGeneratePCRTransferred />} />
  <Route path="proceedings-centre/generate-pcr/completed"   element={<CentreGeneratePCRCompleted />} />
  {/* Centre — PCR Proceedings */}
  <Route path="proceedings-centre/pcr-proceedings/list"        element={<CentrePCRProceedingsList />} />
  <Route path="proceedings-centre/pcr-proceedings/transferred" element={<CentrePCRProceedingsTransferred />} />
  <Route path="proceedings-centre/pcr-proceedings/completed"   element={<CentrePCRProceedingsCompleted />} />
</Route>



<Route path="/testing-office" element={<TestingLayout />}>
  <Route index element={<TestingDashboard />} />
  <Route path="forms/:status" element={<TestingFormsList />} />
  <Route path="form/:id" element={<TestingFormDetail />} />
  <Route path="works" element={<TestingWorks />} />
  <Route path="departments" element={<TestingDepartments />} />
  <Route path="staff" element={<TestingStaff />} />
  <Route path="reports" element={<TestingReports />} />
</Route>


<Route path="/training-office" element={<TrainingLayout />}>
  <Route index element={<TrainingDashboard />} />
  <Route path="trainings"      element={<TrainingTrainings />} />
  <Route path="registrations"  element={<TrainingRegistrations key="all" />} />
  <Route path="refunds"        element={<TrainingRegistrations key="refunds" defaultStatus="refund_pending" />} />
  <Route path="proceedings"    element={<TrainingProceedings />} />
  <Route path="completed-proceedings" element={<TrainingCompleted />} />
  <Route path="verify"         element={<TrainingVerify />} />
</Route>





        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}