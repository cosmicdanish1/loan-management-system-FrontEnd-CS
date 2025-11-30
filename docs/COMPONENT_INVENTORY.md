# Component Inventory & Route Mapping

**Generated**: 2025-11-30  
**Total Components**: 107

---

## 📊 Summary by Section

| Section | Components | Status |
|---------|-----------|--------|
| Administration | 24 | 🔍 Auditing |
| Masters | 13 | ⏳ Pending |
| Transaction | 18 | ⏳ Pending |
| Reports | 46 | ⏳ Pending |
| Utility | 9 | ⏳ Pending |
| Help | 2 | ⏳ Pending |
| Exit | 1 | ⏳ Pending |

---

## 🔧 Administration (24 components)

### Loan Management (3)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 1 | Loan Application | `Administration/loan/Loan Application/page/` | `ADMIN_LOAN_APPLICATION` | ✅ `/loan-application` | Match |
| 2 | Change Loan Surety | `Administration/loan/Change Loan Surety/pages/` | `ADMIN_LOAN_CHANGE_SURETY` | ✅ `/change-loan-surety` | Match |
| 3 | Interest Calculation Posting | `Administration/loan/Interest Calculation Posting/page/` | `ADMIN_LOAN_INTEREST_CALC_POST` | ✅ `/interest-calculation-posting` | Match |

### Certificate Setting & Printing (4)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 4 | Certificate Parameter Setting | `Administration/CertificateSettingAndPrinting/CertificateParameterSetting/page/` | `ADMIN_CERT_PARAM_SETTING` | ✅ `/certificate/parameter-setting` | Match |
| 5 | Fixed Deposit Certificate Printing | `Administration/CertificateSettingAndPrinting/FixedDepositCertificatePrinting/page/` | `ADMIN_CERT_FD_PRINTING` | ✅ `/certificate/fd-printing` | Match |
| 6 | Passbook Parameter Setting | `Administration/CertificateSettingAndPrinting/PassbookParameterSetting/page/` | `ADMIN_CERT_PASSBOOK_PARAM` | ✅ `/certificate/passbook-parameter` | Match |
| 7 | Share Certificate Printing | `Administration/CertificateSettingAndPrinting/ShareCertificatePrinting/page/` | `ADMIN_CERT_SHARE_PRINTING` | ✅ `/certificate/share-printing` | Match |

### Core Administration (7)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 8 | Day End | `Administration/DayEnd/page/` | `ADMIN_DAY_END` | ✅ `/day-end` | Match |
| 9 | Demand Print Order | `Administration/DemandPrintOrder/page/` | `ADMIN_DEMAND_PRINT_ORDER` | ✅ `/demand-print-order` | Match |
| 10 | Deposit Loan Slab | `Administration/DepositLoanSlab/page/` | `ADMIN_DEPOSIT_LOAN_SLAB` | ✅ `/deposit-loan-slab` | Match |
| 11 | Head Addition Modification | `Administration/HeadAdditionModification/page/` | `ADMIN_HEAD_ADD_MOD` | ✅ `/head-addition-modification` | Match |
| 12 | Head Opening Balance | `Administration/HeadOpeningBalance/page/` | `ADMIN_HEAD_OPEN_BAL` | ✅ `/head-opening-balance` | Match |
| 13 | Interest Calculation | `Administration/InterestCalculation/page/` | `ADMIN_INTEREST_CALC` | ✅ `/interest-calculation` | Match |
| 14 | Modify Business Rules | `Administration/ModifyBusinessRules/page/` | `ADMIN_MODIFY_BIZ_RULES` | ✅ `/modify-business-rules` | Match |

### Financial Year (4)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 15 | Transfer Entries For Closing | `Administration/FinancialYear/TransferEntriesForClosing/page/` | `ADMIN_FIN_YEAR_TRANSFER` | ✅ `/financial-year/transfer-entries` | Match |
| 16 | Financial Year Closing | `Administration/FinancialYear/FinancialYearClosing/page/` | `ADMIN_FIN_YEAR_CLOSING` | ✅ `/financial-year/closing` | Match |
| 17 | Balance Transfer | `Administration/FinancialYear/BalanceTransfer/page/` | `ADMIN_FIN_YEAR_BALANCE_TRANSFER` | ✅ `/financial-year/balance-transfer` | Match |
| 18 | PL Year End Process | `Administration/FinancialYear/PLYearEndProcess/page/` | `ADMIN_FIN_YEAR_PL_PROCESS` | ✅ `/financial-year/pl-process` | Match |

### Security (4)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 19 | Create/Modify Users | `Administration/Security/CreateModifyUsers/page/` | `ADMIN_USER_MANAGEMENT` | ✅ `/user-management` | Match |
| 20 | Role Management | `Administration/Security/RoleManagement/page/` | `ADMIN_ROLE_MANAGEMENT` | ✅ `/role-management` | Match |
| 21 | Change Password | `Administration/Security/ChangePassword/page/` | `ADMIN_CHANGE_PASSWORD` | ✅ `/change-password` | Match |
| 22 | Logout User | `Administration/Security/LogoutUser/page/` | `ADMIN_LOGOUT_USER` | ✅ `/logout-user` | Match |

---

## 👥 Masters (13 components)

| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 23 | Member Master | `Masters/MemberMaster/page/` | `MASTERS_MEMBER` | ✅ `/masters/member` | Match |
| 24 | Signature Scanning | `Masters/SignatureScanning/page/` | `MASTERS_SIGNATURE_SCANNING` | ✅ `/masters/signature-scanning` | Match |
| 25 | RD Account Opening | `Masters/RdAccount/RdAccountOpening/page/` | `MASTERS_RD_ACCOUNT_OPENING` | ✅ `/masters/rd-account/opening` | Match |
| 26 | Pass RD Account | `Masters/RdAccount/PassRdAccount/page/` | `MASTERS_RD_ACCOUNT_PASS` | ✅ `/masters/rd-account/pass` | Match |
| 27 | Saving Account Opening | `Masters/SavingAccountOpening/page/` | `MASTERS_SAVING_ACCOUNT_OPENING` | ✅ `/masters/saving-account-opening` | Match |
| 28 | Wing/Office Master | `Masters/WingOfficeMaster/page/` | `MASTERS_WING_OFFICE` | ✅ `/masters/wing-office` | Match |
| 29 | Modify FD Account | `Masters/ModifyFdAccount/page/` | `MASTERS_MODIFY_FD_ACCOUNT` | ✅ `/masters/modify-fd-account` | Match |
| 30 | Modify Member Balance | `Masters/ModifyMemberBalance/page/` | `MASTERS_MODIFY_MEMBER_BALANCE` | ✅ `/masters/modify-member-balance` | Match |
| 31 | Cast Category | `Masters/CastCategory/page/` | `MASTERS_CAST_CATEGORY` | ✅ `/masters/cast-category` | Match |
| 32 | Designation Master | `Masters/DesignationMaster/page/` | `MASTERS_DESIGNATION` | ✅ `/masters/designation` | Match |
| 33 | FD/RD/SB Entry | `Masters/DataEntry/FdRdSbEntry/page/` | `MASTERS_DATA_ENTRY_FD_RD_SB` | ✅ `/masters/data-entry/fd-rd-sb` | Match |
| 34 | Loan Entry | `Masters/DataEntry/LoanEntry/page/` | `MASTERS_DATA_ENTRY_LOAN` | ✅ `/masters/data-entry/loan` | Match |

---

## 💰 Transaction (18 components)

### Receipt & Payment (4)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 35 | Payment Voucher Creation | `Transaction/Receipt&Payment/PaymentVoucherCreation/page/` | `TRANS_RECEIPT_PAYMENT_VOUCHER_CREATION` | ✅ `/transaction/receipt-payment/payment-voucher-creation` | Match |
| 36 | Voucher Payment | `Transaction/Receipt&Payment/VoucherPayment/page/` | `TRANS_VOUCHER_PAYMENT` | ✅ `/transaction/receipt-payment/voucher-payment` | Match |
| 37 | Receipt | `Transaction/Receipt&Payment/Receipt/page/` | `TRANS_RECEIPT` | ✅ `/transaction/receipt-payment/receipt` | Match |
| 38 | Dividend Payment | `Transaction/Receipt&Payment/DividendPayment/page/` | `TRANS_DIVIDEND_PAYMENT` | ✅ `/transaction/receipt-payment/dividend-payment` | Match |

### Fixed Deposit (3)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 39 | Fixed Deposit Receipt | `Transaction/FixedDeposit/FixedDepositReceipt/page/` | `TRANS_FD_RECEIPT` | ✅ `/transaction/fixed-deposit/receipt` | Match |
| 40 | FD Interest Voucher Posting | `Transaction/FixedDeposit/FDInterestVoucherPosting/page/` | `TRANS_FD_INTEREST_VOUCHER_POSTING` | ✅ `/transaction/fixed-deposit/interest-voucher-posting` | Match |
| 41 | FD Withdrawal/Interest Payment | `Transaction/FixedDeposit/FDWithdrawalInterestPayment/page/` | `TRANS_FD_WITHDRAWAL_INT_PAYMENT` | ✅ `/transaction/fixed-deposit/withdrawal-interest-payment` | Match |

### Other Transactions (5)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 42 | Saving | `Transaction/Saving/page/` | `TRANS_SAVING` | ✅ `/transaction/saving` | Match |
| 43 | Journal/Transfer Entry | `Transaction/JournalTransferEntry/page/` | `TRANS_JOURNAL_TRANSFER` | ✅ `/transaction/journal-transfer` | Match |
| 44 | Loan Payment | `Transaction/LoanPayment/page/` | `TRANS_LOAN_PAYMENT` | ✅ `/transaction/loan-payment` | Match |
| 45 | Compulsory Deposit Transaction | `Transaction/CompulsoryDepositTransaction/page/` | `TRANS_COMPULSORY_DEPOSIT` | ✅ `/transaction/compulsory-deposit` | Match |
| 46 | Member Balance Transfer | `Transaction/MemberBalanceTransfer/page/` | `TRANS_MEMBER_BALANCE_TRANSFER` | ✅ `/transaction/member-balance-transfer` | Match |
| 47 | Pass Transactions | `Transaction/PassTransactions/page/` | `TRANS_PASS_TRANSACTIONS` | ✅ `/transaction/pass-transactions` | Match |

### Demand & Recovery (6)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 48 | Import Demand List | `Transaction/Demand&RecoveryList/ImportDemandList/page/` | `TRANS_IMPORT_DEMAND_LIST` | ✅ `/transaction/demand-recovery/import-demand-list` | Match |
| 49 | Generate | `Transaction/Demand&RecoveryList/Generate/page/` | `TRANS_GENERATE_DEMAND` | ✅ `/transaction/demand-recovery/generate` | Match |
| 50 | Updation/Ledger Posting | `Transaction/Demand&RecoveryList/UpdationLedgerPosting/page/` | `TRANS_UPDATION_LEDGER_POSTING` | ✅ `/transaction/demand-recovery/updation-ledger-posting` | Match |
| 51 | Print Members Demand List | `Transaction/Demand&RecoveryList/PrintMembersDemandList/page/` | `TRANS_PRINT_MEMBERS_DEMAND_LIST` | ✅ `/transaction/demand-recovery/print-members-demand-list` | Match |
| 52 | Change Member Office | `Transaction/Demand&RecoveryList/ChangeMemberOffice/page/` | `TRANS_CHANGE_MEMBER_OFFICE` | ✅ `/transaction/demand-recovery/change-member-office` | Match |
| 53 | Modify Short Recovery | `Transaction/Demand&RecoveryList/ModifyShortRecovery/page/` | `TRANS_MODIFY_SHORT_RECOVERY` | ✅ `/transaction/demand-recovery/modify-short-recovery` | Match |

---

## 📊 Reports (46 components)

### Daily Reports (5)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 54 | Cash Book Receiptwise Rough | `Reports/Daily/CashBookReceiptwiseRough/page/` | `REPORTS_DAILY_CASH_BOOK_RECEIPTWISE` | ✅ `/reports/daily/cash-book-receiptwise` | Match |
| 55 | Cash Book | `Reports/Daily/CashBook/page/` | `REPORTS_DAILY_CASH_BOOK` | ✅ `/reports/daily/cash-book` | Match |
| 56 | Day Book | `Reports/Daily/DayBook/page/` | `REPORTS_DAILY_DAY_BOOK` | ✅ `/reports/daily/day-book` | Match |
| 57 | Day Book SB | `Reports/Daily/DayBookSB/page/` | `REPORTS_DAILY_DAY_BOOK_SB` | ✅ `/reports/daily/day-book-sb` | Match |
| 58 | Consolidation Of Daily Account | `Reports/Daily/ConsolidationOfDailyAccount/page/` | `REPORTS_DAILY_CONSOLIDATION` | ✅ `/reports/daily/consolidation` | Match |

### Monthly Reports (7)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 59 | Cash Book Monthly | `Reports/Monthly/CashBookMonthly/page/` | `REPORTS_MONTHLY_CASH_BOOK` | ✅ `/reports/monthly/cash-book-monthly` | Match |
| 60 | Detail Ledger | `Reports/Monthly/DetailLedger/page/` | `REPORTS_MONTHLY_DETAIL_LEDGER` | ✅ `/reports/monthly/detail-ledger` | Match |
| 61 | Bank Detail Ledger | `Reports/Monthly/BankDetailLedger/page/` | `REPORTS_MONTHLY_BANK_DETAIL_LEDGER` | ✅ `/reports/monthly/bank-detail-ledger` | Match |
| 62 | Defaulter List | `Reports/Monthly/DefaulterList/page/` | `REPORTS_MONTHLY_DEFAULTER_LIST` | ✅ `/reports/monthly/defaulter-list` | Match |
| 63 | New Loan Disbursed | `Reports/Monthly/NewLoanDisbursed/page/` | `REPORTS_MONTHLY_NEW_LOAN_DISBURSED` | ✅ `/reports/monthly/new-loan-disbursed` | Match |
| 64 | Member Loan Ledger | `Reports/Monthly/MemberLoanLedger/page/` | `REPORTS_MONTHLY_MEMBER_LOAN_LEDGER` | ✅ `/reports/monthly/member-loan-ledger` | Match |
| 65 | Receipt/Payment Voucher | `Reports/Monthly/PrintVouchers/ReceiptPaymentVoucher/page/` | `REPORTS_MONTHLY_PRINT_RECEIPT_PAYMENT_VOUCHER` | ✅ `/reports/monthly/print-vouchers/receipt-payment` | Match |
| 66 | Journal/Transfer Voucher | `Reports/Monthly/PrintVouchers/JournalTransferVoucher/page/` | `REPORTS_MONTHLY_PRINT_JOURNAL_TRANSFER_VOUCHER` | ✅ `/reports/monthly/print-vouchers/journal-transfer` | Match |

### Yearly Reports (16)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 67 | P&L/Balance Sheet | `Reports/Yearly/PLBalanceSheet/page/` | `REPORTS_YEARLY_PL_BALANCE_SHEET` | ✅ `/reports/yearly/pl-balance-sheet` | Match |
| 68 | Voters/Withdrawal List | `Reports/Yearly/MembersList/VotersWithdrawalList/page/` | `REPORTS_YEARLY_VOTERS_WITHDRAWAL_LIST` | ✅ `/reports/yearly/voters-withdrawal-list` | Match |
| 69 | Dividend Report | `Reports/Yearly/InterestList/DividendReport/page/` | `REPORTS_YEARLY_DIVIDEND_REPORT` | ✅ `/reports/yearly/dividend-report` | Match |
| 70 | Dividend Paid | `Reports/Yearly/InterestList/DividendPaid/page/` | `REPORTS_YEARLY_DIVIDEND_PAID` | ✅ `/reports/yearly/dividend-paid` | Match |
| 71 | Interest List CD/MD/SHRt | `Reports/Yearly/InterestList/InterestListCDMDSHRt/page/` | `REPORTS_YEARLY_INTEREST_LIST` | ✅ `/reports/yearly/interest-list` | Match |
| 72 | Dividend Warrant | `Reports/Yearly/InterestList/DividendWarrant/page/` | `REPORTS_YEARLY_DIVIDEND_WARRANT` | ✅ `/reports/yearly/dividend-warrant` | Match |
| 73 | Define Trial Balance | `Reports/Yearly/CustomizedTrialBalance/DefineTrialBalance/page/` | `REPORTS_YEARLY_DEFINE_TRIAL_BALANCE` | ✅ `/reports/yearly/customized-trial-balance/define-trial-balance` | Match |
| 74 | Open Trial Balance | `Reports/Yearly/CustomizedTrialBalance/OpenTrialBalance/page/` | `REPORTS_YEARLY_OPEN_TRIAL_BALANCE` | ✅ `/reports/yearly/customized-trial-balance/open-trial-balance` | Match |
| 75 | Define Balance Sheet | `Reports/Yearly/CustomizedTrialBalance/DefineBalanceSheet/page/` | `REPORTS_YEARLY_DEFINE_BALANCE_SHEET` | ✅ `/reports/yearly/customized-trial-balance/define-balance-sheet` | Match |
| 76 | Open Balance Sheet | `Reports/Yearly/CustomizedTrialBalance/OpenBalanceSheet/page/` | `REPORTS_YEARLY_OPEN_BALANCE_SHEET` | ✅ `/reports/yearly/customized-trial-balance/open-balance-sheet` | Match |
| 77 | Define P&L | `Reports/Yearly/CustomizedTrialBalance/DefinePL/page/` | `REPORTS_YEARLY_DEFINE_PL` | ✅ `/reports/yearly/customized-trial-balance/define-pl` | Match |
| 78 | Open P&L | `Reports/Yearly/CustomizedTrialBalance/OpenPL/page/` | `REPORTS_YEARLY_OPEN_PL` | ✅ `/reports/yearly/customized-trial-balance/open-pl` | Match |
| 79 | Member Ledger | `Reports/Yearly/MemberLedger/page/` | `REPORTS_YEARLY_MEMBER_LEDGER` | 🔍 **TO CHECK** | Verify |
| 80 | Member Loan Detail | `Reports/Yearly/MemberLoanDetail/page/` | `REPORTS_YEARLY_MEMBER_LOAN_DETAIL` | 🔍 **TO CHECK** | Verify |
| 81 | Share Warrant Printing | `Reports/Yearly/ShareWarrantPrinting/page/` | `REPORTS_YEARLY_SHARE_WARRANT_PRINTING` | 🔍 **TO CHECK** | Verify |
| 82 | Annual Member Statement | `Reports/Yearly/AnnualMemberStatement/page/` | `REPORTS_YEARLY_ANNUAL_MEMBER_STATEMENT` | 🔍 **TO CHECK** | Verify |
| 83 | Yearly Member Statement | `Reports/Yearly/YearlyMemberStatement/page/` | `REPORTS_YEARLY_MEMBER_STATEMENT` | 🔍 **TO CHECK** | Verify |

### Member Statement Reports (9)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 84 | Member Statement | `Reports/MemberStatement/MemberStatement/page/` | `REPORTS_MEMBER_STATEMENT` | ✅ `/reports/member-statement/member-statement` | Match |
| 85 | Saving Statement | `Reports/MemberStatement/SavingStatement/page/` | `REPORTS_SAVING_STATEMENT` | ✅ `/reports/member-statement/saving-statement` | Match |
| 86 | RD Statement | `Reports/MemberStatement/RDStatement/page/` | `REPORTS_RD_STATEMENT` | ✅ `/reports/member-statement/rd-statement` | Match |
| 87 | FD Statement | `Reports/MemberStatement/FDStatement/page/` | `REPORTS_FD_STATEMENT` | ✅ `/reports/member-statement/fd-statement` | Match |
| 88 | RD Statement New | `Reports/MemberStatement/RDStatementNew/page/` | `REPORTS_RD_STATEMENT_NEW` | ✅ `/reports/member-statement/rd-statement-new` | Match |
| 89 | FD Statement New | `Reports/MemberStatement/FDStatementNew/page/` | `REPORTS_FD_STATEMENT_NEW` | ✅ `/reports/member-statement/fd-statement-new` | Match |
| 90 | New Share Certificate | `Reports/MemberStatement/NewShareCertificate/page/` | `REPORTS_NEW_SHARE_CERTIFICATE` | ✅ `/reports/member-statement/new-share-certificate` | Match |
| 91 | Interest Certificate | `Reports/MemberStatement/InterestCertificate/page/` | `REPORTS_INTEREST_CERTIFICATE` | ✅ `/reports/member-statement/interest-certificate` | Match |
| 92 | Loan Nil Certificate | `Reports/MemberStatement/LoanNilCertificate/page/` | `REPORTS_LOAN_NIL_CERTIFICATE` | ✅ `/reports/member-statement/loan-nil-certificate` | Match |

### Account Reports (7)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 93 | Account Closing Register | `Reports/AccountReports/AccountClosingRegister/page/` | `REPORTS_ACCOUNT_CLOSING_REGISTER` | ✅ `/reports/account-reports/account-closing-register` | Match |
| 94 | Fixed Deposit Certificate | `Reports/AccountReports/FixedDepositCertificate/page/` | `REPORTS_FIXED_DEPOSIT_CERTIFICATE` | ✅ `/reports/account-reports/fixed-deposit-certificate` | Match |
| 95 | Share Certificate | `Reports/AccountReports/ShareCertificate/page/` | `REPORTS_SHARE_CERTIFICATE` | ✅ `/reports/account-reports/share-certificate` | Match |
| 96 | Recurring Details | `Reports/AccountReports/RecurringDetails/page/` | `REPORTS_RECURRING_DETAILS` | ✅ `/reports/account-reports/recurring-details` | Match |
| 97 | Recovery Details | `Reports/AccountReports/RecoveryDetails/page/` | `REPORTS_RECOVERY_DETAILS` | ✅ `/reports/account-reports/recovery-details` | Match |
| 98 | Loan Contributions Register | `Reports/AccountReports/LoanContributionsRegister/page/` | `REPORTS_LOAN_CONTRIBUTIONS_REGISTER` | ✅ `/reports/account-reports/loan-contributions-register` | Match |
| 99 | Lien Account Information | `Reports/AccountReports/LienAccountInformation/page/` | `REPORTS_LIEN_ACCOUNT_INFORMATION` | ✅ `/reports/account-reports/lien-account-information` | Match |

### Other Reports (2)
| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 100 | Member Ledger Report | `Reports/MemberLedgerReport/page/page/` | `REPORTS_MEMBER_LEDGER_REPORT` | ✅ `/reports/member-ledger` | Match |
| 101 | General Ledger | `Reports/GeneralLedger/page/` | `REPORTS_GENERAL_LEDGER` | ✅ `/reports/general-ledger` | Match |
| 102 | Member Detail Ledger | `Reports/MemberDetailLedger/page/` | `REPORTS_MEMBER_DETAIL_LEDGER` | ✅ `/reports/member-detail-ledger` | Match |
| 103 | Jotting Report | `Reports/JottingReport/page/` | `REPORTS_JOTTING_REPORT` | ✅ `/reports/jotting-report` | Match |
| 104 | Account Balance | `Reports/AccountBalance/page/` | `REPORTS_ACCOUNT_BALANCE` | ✅ `/reports/account-balance` | Match |
| 105 | Surety Register | `Reports/SuretyRegister/page/` | `REPORTS_SURETY_REGISTER` | ✅ `/reports/surety-register` | Match |
| 106 | Deposit Due Date Register | `Reports/DepositDueDateRegister/page/` | `REPORTS_DEPOSIT_DUE_DATE_REGISTER` | ✅ `/reports/deposit-due-date-register` | Match |
| 107 | AdHoc Reports | `Reports/AdHocReports/page/` | `REPORTS_ADHOC_REPORTS` | ✅ `/reports/adhoc-reports` | Match |
| 108 | Pass Book Printing | `Reports/PassBookPrinting/page/` | `REPORTS_PASS_BOOK_PRINTING` | ✅ `/reports/pass-book-printing` | Match |

---

## 🔧 Utility (9 components)

| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 109 | Premature Information RD | `Utility/PrematureInformation/RD/page/` | `UTILITY_PREMATURE_INFO_RD` | ✅ `/utility/premature-information/rd` | Match |
| 110 | Premature Information SB | `Utility/PrematureInformation/SB/page/` | `UTILITY_PREMATURE_INFO_SB` | ✅ `/utility/premature-information/sb` | Match |
| 111 | Calculator | `Utility/Calculator/page/` | `UTILITY_CALCULATOR` | ✅ `/utility/calculator` | Match |
| 112 | Find | `Utility/Find/page/` | `UTILITY_FIND` | ✅ `/utility/find` | Match |
| 113 | Member Balance | `Utility/MemberBalance/page/` | `UTILITY_MEMBER_BALANCE` | ✅ `/utility/member-balance` | Match |
| 114 | EMI Chart | `Utility/EMIChart/page/` | `UTILITY_EMI_CHART` | ✅ `/utility/emi-chart` | Match |
| 115 | Database Backup | `Utility/DatabaseBackup/page/` | `UTILITY_DATABASE_BACKUP` | ✅ `/utility/database-backup` | Match |
| 116 | Update Saving Interest | `Utility/UpdateSavingInterest/page/` | `UTILITY_UPDATE_SAVING_INTEREST` | ✅ `/utility/update-saving-interest` | Match |
| 117 | Interest Receivable/Received Statement | `Utility/InterestReceivableReceivedStatement/page/` | `UTILITY_INTEREST_RECEIVABLE_RECEIVED_STATEMENT` | ✅ `/utility/interest-receivable-received-statement` | Match |
| 118 | Andaj Patrak Format | `Utility/AndajPatrakFormat/page/` | `UTILITY_ANDAJ_PATRAK_FORMAT` | ✅ `/utility/andaj-patrak-format` | Match |

---

## ❓ Help (2 components)

| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 119 | About | `Help/About/page/` | `HELP_ABOUT` | ✅ `/help/about` | Match |
| 120 | Contents | `Help/Contents/page/` | `HELP_CONTENTS` | ✅ `/help/contents` | Match |

---

## 🚪 Exit (1 component)

| # | Component | File Path | Route Constant | Current Routes | Status |
|---|-----------|-----------|----------------|----------------|--------|
| 121 | Exit Option 1 | `Exit/ExitOption1/page/` | `EXIT_OPTION_1` | ✅ `/exit/option1` | Match |

---

## 🔍 Audit Findings

### ✅ Good News
- **121 total components** identified
- Most routes follow consistent patterns
- Strong organization by feature area

### ⚠️ Items to Verify
- 5 yearly report components need verification (#79-83)
- Route naming needs standardization (mostly match)
- Some routes may not be in ROUTES config yet

### 📋 Next Steps
1. Verify the 5 yearly reports routes in Navbar.tsx and main.ts
2. Add any missing routes to `src/config/routes.ts`
3. Check for route inconsistencies across files
4. Proceed with Phase 3: Complete route configuration
