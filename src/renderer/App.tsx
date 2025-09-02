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
import UserManagement from '../service/Administration/Security/CreateModifyUsers/page/CreateModifyUsers';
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

// Transaction Components
import PaymentVoucherCreation from '../service/Transaction/Receipt&Payment/PaymentVoucherCreation/page/PaymentVoucherCreation';
import VoucherPayment from '../service/Transaction/Receipt&Payment/VoucherPayment/page/VoucherPayment';
import Receipt from '../service/Transaction/Receipt&Payment/Receipt/page/Receipt';
import DividendPayment from '../service/Transaction/Receipt&Payment/DividendPayment/page/DividendPayment';

// Fixed Deposit Components
import FixedDepositReceipt from '../service/Transaction/FixedDeposit/FixedDepositReceipt/page/FixedDepositReceipt';
import FDInterestVoucherPosting from '../service/Transaction/FixedDeposit/FDInterestVoucherPosting/page/FDInterestVoucherPosting';

// Report Components
import MemberLedgerReport from '../service/Reports/MemberLedgerReport/page/MemberLedgerReport';
import GeneralLedger from '../service/Reports/GeneralLedger/page/GeneralLedger';
import MemberDetailLedger from '../service/Reports/MemberDetailLedger/page/MemberDetailLedger';
import JottingReport from '../service/Reports/JottingReport/page/JottingReport';
import AccountBalance from '../service/Reports/AccountBalance/page/AccountBalance';
import SuretyRegister from '../service/Reports/SuretyRegister/page/SuretyRegister';
import DepositDueDateRegister from '../service/Reports/DepositDueDateRegister/page/DepositDueDateRegister';
import AdHocReports from '../service/Reports/AdHocReports/page/AdHocReports';
import PassBookPrinting from '../service/Reports/PassBookPrinting/page/PassBookPrinting';

// Report Components - Daily
import CashBookReceiptwiseRough from '../service/Reports/Daily/CashBookReceiptwiseRough/page/CashBookReceiptwiseRough';
import CashBook from '../service/Reports/Daily/CashBook/page/CashBook';
import DayBook from '../service/Reports/Daily/DayBook/page/DayBook';
import DayBookSB from '../service/Reports/Daily/DayBookSB/page/DayBookSB';
import ConsolidationOfDailyAccount from '../service/Reports/Daily/ConsolidationOfDailyAccount/page/ConsolidationOfDailyAccount';

// Report Components - Monthly
import CashBookMonthly from '../service/Reports/Monthly/CashBookMonthly/page/CashBookMonthly';
import DetailLedger from '../service/Reports/Monthly/DetailLedger/page/DetailLedger';
import BankDetailLedger from '../service/Reports/Monthly/BankDetailLedger/page/BankDetailLedger';
import DefaulterList from '../service/Reports/Monthly/DefaulterList/page/DefaulterList';
import NewLoanDisbursed from '../service/Reports/Monthly/NewLoanDisbursed/page/NewLoanDisbursed';
import MemberLoanLedger from '../service/Reports/Monthly/MemberLoanLedger/page/MemberLoanLedger';

// Print Vouchers
import ReceiptPaymentVoucher from '../service/Reports/Monthly/PrintVouchers/ReceiptPaymentVoucher/page/ReceiptPaymentVoucher';
import JournalTransferVoucher from '../service/Reports/Monthly/PrintVouchers/JournalTransferVoucher/page/JournalTransferVoucher';

// Yearly Reports
import PLBalanceSheet from '../service/Reports/Yearly/PLBalanceSheet/page/PLBalanceSheet';
import VotersWithdrawalList from '../service/Reports/Yearly/MembersList/VotersWithdrawalList/page/VotersWithdrawalList';
import DividendReport from '../service/Reports/Yearly/InterestList/DividendReport/page/DividendReport';
import DividendPaid from '../service/Reports/Yearly/InterestList/DividendPaid/page/DividendPaid';
import InterestListCDMDSHRt from '../service/Reports/Yearly/InterestList/InterestListCDMDSHRt/page/InterestListCDMDSHRt';
import DividendWarrant from '../service/Reports/Yearly/InterestList/DividendWarrant/page/DividendWarrant';
import DefineTrialBalance from '../service/Reports/Yearly/CustomizedTrialBalance/DefineTrialBalance/page/DefineTrialBalance';
import OpenTrialBalance from '../service/Reports/Yearly/CustomizedTrialBalance/OpenTrialBalance/page/OpenTrialBalance';
import DefineBalanceSheet from '../service/Reports/Yearly/CustomizedTrialBalance/DefineBalanceSheet/page/DefineBalanceSheet';
import OpenBalanceSheet from '../service/Reports/Yearly/CustomizedTrialBalance/OpenBalanceSheet/page/OpenBalanceSheet';
import DefinePL from '../service/Reports/Yearly/CustomizedTrialBalance/DefinePL/page/DefinePL';
import OpenPL from '../service/Reports/Yearly/CustomizedTrialBalance/OpenPL/page/OpenPL';
import MemberLoanDetail from '../service/Reports/Yearly/MemberLoanDetail/page/MemberLoanDetail';
import ShareWarrantPrinting from '../service/Reports/Yearly/ShareWarrantPrinting/page/ShareWarrantPrinting';
import AnnualMemberStatement from '../service/Reports/Yearly/AnnualMemberStatement/page/AnnualMemberStatement';
import MemberLedgerYearly from '../service/Reports/Yearly/MemberLedger/page/MemberLedger';
import MemberStatement from '../service/Reports/Yearly/MemberStatement/MemberStatement/page/MemberStatement';
import SavingStatement from '../service/Reports/Yearly/MemberStatement/SavingStatement/page/SavingStatement';
import RDStatement from '../service/Reports/Yearly/MemberStatement/RDStatement/page/RDStatement';
import FDStatement from '../service/Reports/Yearly/MemberStatement/FDStatement/page/FDStatement';
import RDStatementNew from '../service/Reports/Yearly/MemberStatement/RDStatementNew/page/RDStatementNew';
import FDStatementNew from '../service/Reports/Yearly/MemberStatement/FDStatementNew/page/FDStatementNew';
import NewShareCertificate from '../service/Reports/Yearly/MemberStatement/NewShareCertificate/page/NewShareCertificate';
import InterestCertificate from '../service/Reports/Yearly/MemberStatement/InterestCertificate/page/InterestCertificate';
import LoanNilCertificate from '../service/Reports/Yearly/MemberStatement/LoanNilCertificate/page/LoanNilCertificate';

// Utility Components
import PrematureInformationRD from '../service/Utility/PrematureInformation/RD/page/PrematureInformationRD';
import PrematureInformationSB from '../service/Utility/PrematureInformation/SB/page/PrematureInformationSB';
import Calculator from '../service/Utility/Calculator/page/Calculator';
import Find from '../service/Utility/Find/page/Find';
import MemberBalance from '../service/Utility/MemberBalance/page/MemberBalance';
import EMIChart from '../service/Utility/EMIChart/page/EMIChart';
import SettingsPage from '../components/settings/SettingsPage';
import DatabaseBackup from '../service/Utility/DatabaseBackup/page/DatabaseBackup';
import UpdateSavingInterest from '../service/Utility/UpdateSavingInterest/page/UpdateSavingInterest';
import InterestReceivableReceivedStatement from '../service/Utility/InterestReceivableReceivedStatement/page/InterestReceivableReceivedStatement';
import AndajPatrakFormat from '../service/Utility/AndajPatrakFormat/page/AndajPatrakFormat';

// Help Components
import About from '../service/Help/About/page/About';
import Contents from '../service/Help/Contents/page/Contents';

  // Exit Components
import ExitOption1 from '../service/Exit/ExitOption1/page/ExitOption1';

// Account Reports
import FixedDepositCertificate from '../service/Reports/AccountReports/FixedDepositCertificate/page/FixedDepositCertificate';
import ShareCertificate from '../service/Reports/AccountReports/ShareCertificate/page/ShareCertificate';
import RecurringDetails from '../service/Reports/AccountReports/RecurringDetails/page/RecurringDetails';
import RecoveryDetails from '../service/Reports/AccountReports/RecoveryDetails/page/RecoveryDetails';
import LienAccountInformation from '../service/Reports/AccountReports/LienAccountInformation/page/LienAccountInformation';

// New Transaction Components
import Saving from '../service/Transaction/Saving/page/Saving';
import JournalTransferEntry from '../service/Transaction/JournalTransferEntry/page/JournalTransferEntry';
import LoanPayment from '../service/Transaction/LoanPayment/page/LoanPayment';
import CompulsoryDepositTransaction from '../service/Transaction/CompulsoryDepositTransaction/page/CompulsoryDepositTransaction';
import MemberBalanceTransfer from '../service/Transaction/MemberBalanceTransfer/page/MemberBalanceTransfer';
import PassTransactions from '../service/Transaction/PassTransactions/page/PassTransactions';
import FDWithdrawalInterestPayment from '../service/Transaction/FixedDeposit/FDWithdrawalInterestPayment/page/FDWithdrawalInterestPayment';

// Demand & Recovery List Components
import ImportDemandList from '../service/Transaction/Demand&RecoveryList/ImportDemandList/page/ImportDemandList';
import Generate from '../service/Transaction/Demand&RecoveryList/Generate/page/Generate';
import UpdationLedgerPosting from '../service/Transaction/Demand&RecoveryList/UpdationLedgerPosting/page/UpdationLedgerPosting';
import PrintMembersDemandList from '../service/Transaction/Demand&RecoveryList/PrintMembersDemandList/page/PrintMembersDemandList';
import ChangeMemberOffice from '../service/Transaction/Demand&RecoveryList/ChangeMemberOffice/page/ChangeMemberOffice';
import ModifyShortRecovery from '../service/Transaction/Demand&RecoveryList/ModifyShortRecovery/page/ModifyShortRecovery';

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
        <Route path="/settings" element={<SettingsPage />} />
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
        
        {/* Print Voucher Routes */}
        <Route path="/reports/print-vouchers/receipt-payment" element={<ReceiptPaymentVoucher />} />
        <Route path="/reports/print-vouchers/journal-transfer" element={<JournalTransferVoucher />} />

        {/* Yearly Report Routes */}
        <Route path="/reports/yearly/pl-balance-sheet" element={<PLBalanceSheet />} />
        <Route path="/reports/yearly/members/voters-withdrawal-list" element={<VotersWithdrawalList />} />
        
        {/* Interest List Reports */}
        <Route path="/reports/yearly/interest-list/dividend-report" element={<DividendReport />} />
        <Route path="/reports/yearly/interest-list/dividend-paid" element={<DividendPaid />} />
        <Route path="/reports/yearly/interest-list/cd-md-shrt" element={<InterestListCDMDSHRt />} />
        <Route path="/reports/yearly/interest-list/dividend-warrant" element={<DividendWarrant />} />
        
        {/* Customized Trial Balance Reports */}
        <Route path="/reports/yearly/customized-trial-balance/define-trial-balance" element={<DefineTrialBalance />} />
        <Route path="/reports/yearly/customized-trial-balance/open-trial-balance" element={<OpenTrialBalance />} />
        <Route path="/reports/yearly/customized-trial-balance/define-balance-sheet" element={<DefineBalanceSheet />} />
        <Route path="/reports/yearly/customized-trial-balance/open-balance-sheet" element={<OpenBalanceSheet />} />
        <Route path="/reports/yearly/customized-trial-balance/define-pl" element={<DefinePL />} />
        <Route path="/reports/yearly/customized-trial-balance/open-pl" element={<OpenPL />} />
        
        <Route path="/reports/yearly/member-loan-detail" element={<MemberLoanDetail />} />
        <Route path="/reports/yearly/share-warrant-printing" element={<ShareWarrantPrinting />} />
        <Route path="/reports/yearly/annual-member-statement" element={<AnnualMemberStatement />} />
        <Route path="/reports/yearly/member-ledger" element={<MemberLedgerYearly />} />
        <Route path="/reports/yearly/member-statement" element={<MemberStatement />} />
        
        {/* Member Statement Reports */}
        <Route path="/reports/yearly/member-statement/saving-statement" element={<SavingStatement />} />
        <Route path="/reports/yearly/member-statement/rd-statement" element={<RDStatement />} />
        <Route path="/reports/yearly/member-statement/fd-statement" element={<FDStatement />} />
        <Route path="/reports/yearly/member-statement/rd-statement-new" element={<RDStatementNew />} />
        <Route path="/reports/yearly/member-statement/fd-statement-new" element={<FDStatementNew />} />
        <Route path="/reports/yearly/member-statement/new-share-certificate" element={<NewShareCertificate />} />
        <Route path="/reports/yearly/member-statement/interest-certificate" element={<InterestCertificate />} />
        <Route path="/reports/yearly/member-statement/loan-nil-certificate" element={<LoanNilCertificate />} />

        {/* Report Routes */}
        <Route path="/reports/member-ledger" element={<MemberLedgerReport />} />
        <Route path="/reports/general-ledger" element={<GeneralLedger />} />
        <Route path="/reports/member-detail-ledger" element={<MemberDetailLedger />} />
        <Route path="/reports/jotting-report" element={<JottingReport />} />
        <Route path="/reports/account-balance" element={<AccountBalance />} />
        <Route path="/reports/surety-register" element={<SuretyRegister />} />
        <Route path="/reports/deposit-due-date-register" element={<DepositDueDateRegister />} />
        <Route path="/reports/adhoc-reports" element={<AdHocReports />} />
        
        {/* Account Reports */}
        <Route path="/reports/account-reports/fixed-deposit-certificate" element={<FixedDepositCertificate />} />
        <Route path="/reports/account-reports/share-certificate" element={<ShareCertificate />} />
        <Route path="/reports/account-reports/recurring-details" element={<RecurringDetails />} />
        <Route path="/reports/account-reports/recovery-details" element={<RecoveryDetails />} />
        <Route path="/reports/account-reports/lien-account-information" element={<LienAccountInformation />} />
        
        {/* Utility Routes */}
        <Route path="/utility/premature-information/rd" element={<PrematureInformationRD />} />
        <Route path="/utility/premature-information/sb" element={<PrematureInformationSB />} />
        <Route path="/utility/calculator" element={<Calculator />} />
        <Route path="/utility/find" element={<Find />} />
        <Route path="/utility/member-balance" element={<MemberBalance />} />
        <Route path="/utility/emi-chart" element={<EMIChart />} />
        <Route path="/utility/database-backup" element={<DatabaseBackup />} />
        <Route path="/utility/update-saving-interest" element={<UpdateSavingInterest />} />
        <Route path="/utility/interest-receivable-received-statement" element={<InterestReceivableReceivedStatement />} />
        <Route path="/utility/andaj-patrak-format" element={<AndajPatrakFormat />} />
        
        {/* Help Routes */}
        <Route path="/help/about" element={<About />} />
        <Route path="/help/contents" element={<Contents />} />
        
        {/* Exit Routes */}
        <Route path="/exit/option1" element={<ExitOption1 />} />
        <Route path="/reports/pass-book-printing" element={<PassBookPrinting />} />

        {/* Daily Report Routes */}
        <Route path="/reports/daily/cash-book-receiptwise" element={<CashBookReceiptwiseRough />} />
        <Route path="/reports/daily/cash-book" element={<CashBook />} />
        <Route path="/reports/daily/day-book" element={<DayBook />} />
        <Route path="/reports/daily/day-book-sb" element={<DayBookSB />} />
        <Route path="/reports/daily/consolidation" element={<ConsolidationOfDailyAccount />} />

        {/* Monthly Report Routes */}
        <Route path="/reports/monthly/cash-book-monthly" element={<CashBookMonthly />} />
        <Route path="/reports/monthly/detail-ledger" element={<DetailLedger />} />
        <Route path="/reports/monthly/bank-detail-ledger" element={<BankDetailLedger />} />
        <Route path="/reports/monthly/defaulter-list" element={<DefaulterList />} />
        <Route path="/reports/monthly/new-loan-disbursed" element={<NewLoanDisbursed />} />
        <Route path="/reports/monthly/member-loan-ledger" element={<MemberLoanLedger />} />
        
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

        {/* Transaction Routes */}
        <Route path="/transaction/receipt-payment">
          <Route path="payment-voucher-creation" element={<PaymentVoucherCreation />} />
          <Route path="voucher-payment" element={<VoucherPayment />} />
          <Route path="receipt" element={<Receipt />} />
          <Route path="dividend-payment" element={<DividendPayment />} />
        </Route>

        {/* Fixed Deposit Routes */}
        <Route path="/transaction/fixed-deposit">
          <Route path="receipt" element={<FixedDepositReceipt />} />
          <Route path="interest-voucher-posting" element={<FDInterestVoucherPosting />} />
          <Route path="withdrawal-interest-payment" element={<FDWithdrawalInterestPayment />} />
        </Route>

        {/* New Transaction Routes */}
        <Route path="/transaction/saving" element={<Saving />} />
        <Route path="/transaction/journal-transfer" element={<JournalTransferEntry />} />
        <Route path="/transaction/loan-payment" element={<LoanPayment />} />
        <Route path="/transaction/compulsory-deposit" element={<CompulsoryDepositTransaction />} />
        <Route path="/transaction/member-balance-transfer" element={<MemberBalanceTransfer />} />
        <Route path="/transaction/pass-transactions" element={<PassTransactions />} />

        {/* Demand & Recovery List Routes */}
        <Route path="/transaction/demand-recovery">
          <Route path="import-demand-list" element={<ImportDemandList />} />
          <Route path="generate" element={<Generate />} />
          <Route path="updation-ledger-posting" element={<UpdationLedgerPosting />} />
          <Route path="print-members-demand-list" element={<PrintMembersDemandList />} />
          <Route path="change-member-office" element={<ChangeMemberOffice />} />
          <Route path="modify-short-recovery" element={<ModifyShortRecovery />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;