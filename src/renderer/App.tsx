// src/renderer/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from '../pages/dashboard';
import LoanApplication from '../service/Administration/loan/Loan Application/page/LoanApplication';
import ChangeLoanSurety from '../service/Administration/loan/Change Loan Surety/pages/ChangeLoanSurety';
import InterestCalculationPosting from '../service/Administration/loan/Interest Calculation Posting/page/InterestCalculationPosting';
import DayEnd from '../service/Administration/DayEnd/page/DayEnd';
import InterestCalculation from '../service/Administration/InterestCalculation/page/InterestCalculation';
import DepositLoanSlab from '../service/Administration/DepositLoanSlab/page/DepositLoanSlab';
import HeadAdditionModification from '../service/Administration/HeadAdditionModification/page/HeadAdditionModification';
import HeadOpeningBalance from '../service/Administration/HeadOpeningBalance/page/HeadOpeningBalance';
import BackupRestore from '../service/Administration/BackupRestore/page/BackupRestore';
import UserManagement from '../service/Administration/Security/UserManagement/page/UserManagement';
import RoleManagement from '../service/Administration/Security/RoleManagement/page/RoleManagement';
import ChangePassword from '../service/Administration/Security/ChangePassword/page/ChangePassword';
import LogoutUser from '../service/Administration/Security/LogoutUser/page/LogoutUser';
import TransferEntriesForClosing from '../service/Administration/FinancialYear/TransferEntriesForClosing/page/TransferEntriesForClosing';
import FinancialYearClosing from '../service/Administration/FinancialYear/FinancialYearClosing/page/FinancialYearClosing';
import BalanceTransfer from '../service/Administration/FinancialYear/BalanceTransfer/page/BalanceTransfer';
import PLYearEndProcess from '../service/Administration/FinancialYear/PLYearEndProcess/page/PLYearEndProcess';
import ModifyBusinessRules from '../service/Administration/ModifyBusinessRules/page/ModifyBusinessRules';
import DemandPrintOrder from '../service/Administration/DemandPrintOrder/page/DemandPrintOrder';
import CertificateParameterSetting from '../service/Administration/CertificateSettingAndPrinting/CertificateParameterSetting/page/CertificateParameterSetting';
import FixedDepositCertificatePrinting from '../service/Administration/CertificateSettingAndPrinting/FixedDepositCertificatePrinting/page/FixedDepositCertificatePrinting';
import ShareCertificatePrinting from '../service/Administration/CertificateSettingAndPrinting/ShareCertificatePrinting/page/ShareCertificatePrinting';
import PassbookParameterSetting from '../service/Administration/CertificateSettingAndPrinting/PassbookParameterSetting/page/PassbookParameterSetting';
import MemberMaster from '../service/Masters/MemberMaster/page/MemberMaster';
import SignatureScanning from '../service/Masters/SignatureScanning/page/SignatureScanning';
import RdAccount from '../service/Masters/RdAccount/page/RdAccount';
import RdAccountOpening from '../service/Masters/RdAccount/RdAccountOpening/page/RdAccountOpening';
import PassRdAccount from '../service/Masters/RdAccount/PassRdAccount/page/PassRdAccount';
import SavingAccountOpening from '../service/Masters/SavingAccountOpening/page/SavingAccountOpening';
import WingOfficeMaster from '../service/Masters/WingOfficeMaster/page/WingOfficeMaster';
import ModifyFdAccount from '../service/Masters/ModifyFdAccount/page/ModifyFdAccount';
import ModifyMemberBalance from '../service/Masters/ModifyMemberBalance/page/ModifyMemberBalance';
import CastCategory from '../service/Masters/CastCategory/page/CastCategory';
import DesignationMaster from '../service/Masters/DesignationMaster/page/DesignationMaster';
import DataEntry from '../service/Masters/DataEntry/page/DataEntry';
import DataEntryOption1 from '../service/Masters/DataEntry/DataEntryOption1/page/DataEntryOption1';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/loan-application" element={<LoanApplication />} />
        <Route path="/change-loan-surety" element={<ChangeLoanSurety />} />
        <Route path="/interest-calculation-posting" element={<InterestCalculationPosting />} />
        <Route path="/day-end" element={<DayEnd />} />
        <Route path="/interest-calculation" element={<InterestCalculation />} />
        <Route path="/deposit-loan-slab" element={<DepositLoanSlab />} />
        <Route path="/head-addition-modification" element={<HeadAdditionModification />} />
        <Route path="/head-opening-balance" element={<HeadOpeningBalance />} />
        <Route path="/backup-restore" element={<BackupRestore />} />
        <Route path="/user-management" element={<UserManagement />} />
        <Route path="/role-management" element={<RoleManagement />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/logout-user" element={<LogoutUser />} />
        {/* Financial Year Routes */}
        <Route path="/financial-year/transfer-entries" element={<TransferEntriesForClosing />} />
        <Route path="/financial-year/closing" element={<FinancialYearClosing />} />
        <Route path="/financial-year/balance-transfer" element={<BalanceTransfer />} />
        <Route path="/financial-year/pl-process" element={<PLYearEndProcess />} />
        <Route path="/modify-business-rules" element={<ModifyBusinessRules />} />
        <Route path="/demand-print-order" element={<DemandPrintOrder />} />
        
        {/* Certificate Setting and Printing Routes */}
        <Route path="/certificate/parameter-setting" element={<CertificateParameterSetting />} />
        <Route path="/certificate/fd-printing" element={<FixedDepositCertificatePrinting />} />
        <Route path="/certificate/share-printing" element={<ShareCertificatePrinting />} />
        <Route path="/certificate/passbook-parameter" element={<PassbookParameterSetting />} />
        
        {/* Masters Routes */}
        <Route path="/masters/member" element={<MemberMaster />} />
        <Route path="/masters/signature-scanning" element={<SignatureScanning />} />
        <Route path="/masters/saving-account-opening" element={<SavingAccountOpening />} />
        <Route path="/masters/wing-office" element={<WingOfficeMaster />} />
        <Route path="/masters/modify-fd-account" element={<ModifyFdAccount />} />
        <Route path="/masters/modify-member-balance" element={<ModifyMemberBalance />} />
        <Route path="/masters/cast-category" element={<CastCategory />} />
        <Route path="/masters/designation" element={<DesignationMaster />} />
        
        {/* Data Entry */}
        <Route path="/masters/data-entry" element={<DataEntry />}>
          <Route path="option1" element={<DataEntryOption1 />} />
        </Route>
        
        {/* RD Account Routes */}
        <Route path="/masters/rd-account" element={<RdAccount />}>
          <Route path="opening" element={<RdAccountOpening />} />
          <Route path="pass" element={<PassRdAccount />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;