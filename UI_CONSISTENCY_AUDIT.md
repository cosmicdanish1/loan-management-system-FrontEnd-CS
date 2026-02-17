# 🔍 FULL Frontend UI Consistency Audit — All Fields, All Screens

> **Generated:** 2026-02-17  
> **Scope:** Every `.tsx` file across `Frontend/src/service/`, `Frontend/src/components/`  
> **Goal:** Standardize ALL labels, placeholders, table column headers, error messages, and terminology across the entire application

---

## 📊 Summary of ALL Inconsistencies Found

| Category                          | Variants Found | Total Instances |
|-----------------------------------|:--------------:|:---------------:|
| Member No / ID                    | **15+ terms**  | **44+**         |
| Account No / ID                   | **8+ terms**   | **16+**         |
| Voucher No / Reference            | **7+ terms**   | **10+**         |
| Wing / Office / Branch            | **12+ terms**  | **18+**         |
| Payment Mode / Instrument         | **6+ terms**   | **10+**         |
| Date (column headers)             | **8+ terms**   | **15+**         |
| Narration / Description / Remarks | **9+ terms**   | **15+**         |
| Interest Rate labeling            | **5+ terms**   | **12+**         |
| Amount / Installment labeling     | **6+ terms**   | **10+**         |
| Sr. No / Serial Number            | **3+ terms**   | **3+**          |
| Member Name (in tables)           | **5+ terms**   | **7+**          |
| Deposit Type labeling             | **3+ terms**   | **3+**          |
| Cheque / Ref No labeling          | **3+ terms**   | **5+**          |
| Loan Type / Classification        | **4+ terms**   | **5+**          |
| Typos & Broken Labels             | **2**          | **2**           |
| Placeholder inconsistencies       | **20+ variants**| **40+**        |
| Error message inconsistencies     | **10+ variants**| **15+**        |

---

## 1️⃣ MEMBER NUMBER / ID (Label Variations)

Same concept — the member's unique number — expressed **15+ different ways**:

| # | Current Term | Used In (File → Line) |
|---|-------------|----------------------|
| 1 | `Member No` | `LoanPaymentForm.tsx:182`, `DividendWarrant.tsx:208`, `MemberMaster.tsx:396`, `CompulsoryDepositForm.tsx:46`, `FDInterestVoucherPosting.tsx:254` |
| 2 | `Member No.` | `LoanDetailsTab.tsx:120,273,326` |
| 3 | `Member ID` | `SavingTransactionForm.tsx:169`, `FDWithdrawalInterestPaymentForm.tsx:210`, `SignatureScanning.tsx:111`, `RDMasterForm.tsx:180`, `FixedDepositCertificatePrinting.tsx:227,369` |
| 4 | `MEMBER ID` | `ChangeMemberOfficeForm.tsx:124` |
| 5 | `Member Identification` | `VoucherPaymentForm.tsx:254`, `ReceiptForm.tsx:202`, `PaymentVoucherForm.tsx:337`, `DividendPaymentForm.tsx:144`, `FixedDepositForm.tsx:144`, `MemberDetailLedger.tsx:198`, `EMIChart.tsx:651` |
| 6 | `Member Identity` | `MemberBalanceTransferForm.tsx:151`, `MemberLoanLedger.tsx:209` |
| 7 | `Member Identity Profile` | `ModifyFDForm.tsx:203` |
| 8 | `Member Reference` | `SavingAccountForm.tsx:166`, `PassRdAccount.tsx:103`, `LoanEntryForm.tsx:199`, `FdRdSbEntryForm.tsx:129`, `PassBookPrinting.tsx:240`, `ReceiptPaymentVoucher.tsx:197`, `ChangeLoanSurety.tsx:81`, `ShareCertificatePrinting.tsx:152` |
| 9 | `Member Information` | `MemberLedgerReport.tsx:241` |
| 10 | `Member Navigation & Selection` | `ModifyBalanceForm.tsx:162` |
| 11 | `Member Number` | `InterestCalculationPosting.tsx:128`, `MemberLoanDetails.tsx:135,251`, `RecoveryDetails.tsx:249` |
| 12 | `Member Code` | `ShareWarrantPrinting.tsx:119`, `AccountClosingRegister.tsx:136,190` |
| 13 | `Client Profile` | `MemberLedger.tsx:329` |
| 14 | `Associated Member` | `ReceiptPaymentVoucher.tsx:417` |
| 15 | `MEMBER UNIT ID` | `MemberBalance.tsx:360`, `Calculator.tsx:429` |
| 16 | `Select Member Unit` | `Calculator.tsx:811` |
| 17 | `Legal Member Identity (First/Middle/Last Name)` | `SavingAccountForm.tsx:196` |
| 18 | `Associate No` | `JournalTransferForm.tsx:79` |
| 19 | `Member Node` | `NewLoanDisbursed.tsx:244` |

> **✅ STANDARD: `Member No`**

---

## 2️⃣ MEMBER NUMBER PLACEHOLDERS

| # | Current Placeholder | File(s) |
|---|---------------------|---------|
| 1 | `"Member Number"` | `PrematureInformationSB.tsx:299` |
| 2 | `"Member No"` | `PrematureInformationRD.tsx:306`, `FDInterestVoucherPosting.tsx:254`, `FDWithdrawalInterestPaymentForm.tsx:222`, `JournalTransferForm.tsx:87`, `PassBookPrinting.tsx:244` |
| 3 | `"MEMBER UNIT ID..."` | `MemberBalance.tsx:360` |
| 4 | `"MEMBER UNIT ID"` | `Calculator.tsx:429` |
| 5 | `"Member ID..."` | `SavingTransactionForm.tsx:175` |
| 6 | `"Member ID"` | `PaymentVoucherForm.tsx:344`, `ShareWarrantPrinting.tsx:281,295` |
| 7 | `"Membership No..."` | `VoucherPaymentForm.tsx:260`, `ReceiptForm.tsx:211`, `DividendPaymentForm.tsx:151`, `FixedDepositForm.tsx:151` |
| 8 | `"Enter member number"` | `MemberLedger.tsx:332`, `ShareCertificate.tsx:256`, `RecoveryDetails.tsx:149`, `RecurringDetails.tsx:277`, `LoanContributionsRegister.tsx:272`, `FixedDepositCertificate.tsx:271`, `MemberLoanSearch.tsx:91`, `MemberLookupInput.tsx:26` |
| 9 | `"Starting member no."` | `MemberLoanDetail.tsx:360` |
| 10 | `"Ending member no."` | `MemberLoanDetail.tsx:376` |
| 11 | `"Search Member ID or Name"` | `MemberStatement.tsx:321` |
| 12 | `"Specific Member"` | `DividendWarrant.tsx:209` |
| 13 | `"MEMBER NUMBER"` | `MemberLoanLedger.tsx:435` |
| 14 | `"Search by Member No, Name or Office..."` | `MemberLookup.tsx:162` |

> **✅ STANDARD: `"Enter Member No"` (single input), `"From Member No"` / `"To Member No"` (ranges), `"Search by Member No or Name"` (search)**

---

## 3️⃣ ACCOUNT NUMBER / ID (Label Variations)

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Account Identification` | `SavingTransactionForm.tsx:156` |
| 2 | `Account Number` | `SavingAccountForm.tsx:222` |
| 3 | `Account No` | `RDMasterForm.tsx:197`, `PassBookPrinting.tsx:257`, `FDWithdrawalInterestPaymentForm.tsx:55`, `LienAccountInformation.tsx:143`, `RecurringDetails.tsx:194`, `AccountClosingRegister.tsx:192`, `DepositDueDateRegister.tsx:82` |
| 4 | `Account Selector (Press Enter to Fetch)` | `PassRdAccount.tsx:115` |
| 5 | `Select FD Account` | `ModifyFDForm.tsx:187` |
| 6 | `Ledger Account No.` | `FdRdSbEntryForm.tsx:141` |
| 7 | `Account Head Architecture` | `GeneralLedger.tsx:188` |
| 8 | `Accounting Head` | `MemberLedgerReport.tsx:264` |
| 9 | `Account Head` | `LoanPaymentForm.tsx:205`, `CashBookMonthly.tsx:186`, `PLBalanceSheet.tsx:182` |
| 10 | `Selected Account Node` | `DetailLedger.tsx:151` |
| 11 | `AcNo` | `FDInterestVoucherPosting.tsx:176` |

> **✅ STANDARD: `Account No` (for deposit/loan accounts), `Account Head` (for GL heads)**

---

## 4️⃣ ACCOUNT NUMBER PLACEHOLDERS

| # | Current Placeholder | File |
|---|---------------------|------|
| 1 | `"Account Number..."` | `SavingTransactionForm.tsx:162` |
| 2 | `"Enter Account ID & Press Enter"` | `PassRdAccount.tsx:123` |
| 3 | `"CHOOSE ACCOUNT HEAD"` | `MemberLedgerReport.tsx:269` |
| 4 | `"SELECT ACCOUNT HEAD"` | `DetailLedger.tsx:372` |
| 5 | `"Search or Select Account Head"` | `JottingReport.tsx:384` |

> **✅ STANDARD: `"Enter Account No"` (accounts), `"Select Account Head"` (GL heads)**

---

## 5️⃣ VOUCHER NO / REFERENCE (Label Variations)

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Voucher No` | `VoucherPaymentForm.tsx:56`, `LoanContributionsRegister.tsx:203` |
| 2 | `Voucher Reference` | `VoucherPaymentForm.tsx:236` |
| 3 | `Voucher Series` | `PaymentVoucherForm.tsx:218` |
| 4 | `Voucher Ref` | `FDWithdrawalInterestPaymentForm.tsx:186` |
| 5 | `Voucher Identifier` | `JournalTransferVoucher.tsx:168` |
| 6 | `Voucher Index` | `ReceiptPaymentVoucher.tsx:185` |
| 7 | `Voucher Identification` | `ReceiptPaymentVoucher.tsx:360` |
| 8 | `Voucher Node` | `DetailLedger.tsx:249` |
| 9 | `Manual Voucher No (Optional)` | `UpdateSavingInterest.tsx:350` |

> **✅ STANDARD: `Voucher No`**

---

## 6️⃣ WING / OFFICE / BRANCH (Label Variations)

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Wing` | `InterestListCDMDSHRt.tsx:250`, `DividendWarrant.tsx:202` |
| 2 | `Wing / Section` | `InterestReceivableReceivedStatement.tsx:253` |
| 3 | `Wing Segment` | `DividendReport.tsx:373` |
| 4 | `Wing Filter` | `DividendPaid.tsx:256` |
| 5 | `Organizational Wing` | `AnnualMemberStatement.tsx:346` |
| 6 | `Administrative Wing` | `MemberBalanceTransferForm.tsx:125`, `ModifyBalanceForm.tsx:149` |
| 7 | `Division Segment` | `VotersWithdrawalList.tsx:375` |
| 8 | `DIVISION / REGIONAL OFFICE` | `PrintMembersDemandListForm.tsx:122` |
| 9 | `Office / Branch` | `InterestReceivableReceivedStatement.tsx:266`, `ReceiptForm.tsx:235` |
| 10 | `Office Designation *` | `PaymentVoucherForm.tsx:254` |
| 11 | `Department / Office` | `LoanPaymentForm.tsx:197` |
| 12 | `Branch / Office` | `FDWithdrawalInterestPaymentForm.tsx:198` |
| 13 | `Branch Office` | `UpdationLedgerPostingForm.tsx:156` |
| 14 | `BRANCH OFFICE` | `PrintMembersDemandListForm.tsx:129` |
| 15 | `Branch Code` | `VotersWithdrawalList.tsx:388` |
| 16 | `Operating Branch` | `AnnualMemberStatement.tsx:359` |
| 17 | `CURRENT BRANCH` / `TARGET BRANCH` | `ChangeMemberOfficeForm.tsx:133,168` |
| 18 | `Dept / Desig` | `NewLoanDisbursed.tsx:262` |

> **✅ STANDARD: `Wing` (for wing dropdown), `Office` (for office/branch dropdown)**

---

## 7️⃣ PAYMENT MODE / INSTRUMENT (Label Variations)

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Settlement Instrument` | `ReceiptForm.tsx:298`, `DividendPaymentForm.tsx:222`, `FixedDepositForm.tsx:365`, `FDWithdrawalInterestPaymentForm.tsx:381` |
| 2 | `Instrument Mode` | `VoucherPaymentForm.tsx:335` |
| 3 | `Payment Modality` | `PaymentVoucherForm.tsx:237` |
| 4 | `Deposit Modality` | `ReceiptForm.tsx:171` |
| 5 | `Int Payment Mode` | `FDInterestVoucherPosting.tsx:345` |
| 6 | `Payment Mode` | `ReceiptPaymentVoucher.tsx:193` |
| 7 | `Payment Infrastructure` | `ReceiptPaymentVoucher.tsx:401` |
| 8 | `Instrument` | `SavingTransactionForm.tsx:241` |

> **✅ STANDARD: `Payment Mode`**

---

## 8️⃣ DATE COLUMN HEADERS (Table Variations)

Same concept — the date column in tables — uses different names:

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Date` | `SavingTransactionForm.tsx:57`, `PassBookPrinting.tsx:140`, `FDStatement.tsx:129`, `SavingStatement.tsx:128`, `RDStatement.tsx:122`, `DividendPaid.tsx:168` |
| 2 | `Post Date` | `MemberLedger.tsx:147`, `MemberStatement.tsx:126` |
| 3 | `POSTING DATE` | `GeneralLedger.tsx:336` |
| 4 | `Posting Date` | `InterestCalculationPosting.tsx:208` |
| 5 | `Select Posting Date` | `InterestCalculation.tsx:248` |
| 6 | `Lifecycle Date` | `DetailLedger.tsx:237` |
| 7 | `Operational Date` | `BankDetailLedger.tsx:240` |
| 8 | `Archival Date` | `JournalTransferVoucher.tsx:172` |
| 9 | `Audit Date` | `ReceiptPaymentVoucher.tsx:189,384` |
| 10 | `Sync Date` | `JournalTransferVoucher.tsx:352` |
| 11 | `Seniority Date` | `VotersWithdrawalList.tsx:232` |
| 12 | `Execution` (for Date) | `NewLoanDisbursed.tsx:232` |
| 13 | `Valuation Date` | `AnnualMemberStatement.tsx:373` |
| 14 | `LastPayDate` | `FDInterestVoucherPosting.tsx:180` |
| 15 | `Last IntPaid Date` | `FDInterestVoucherPosting.tsx:333` |

> **✅ STANDARD: `Date` (general tables), `From Date` / `To Date` (filter labels)**

---

## 9️⃣ NARRATION / DESCRIPTION / PARTICULARS (Label Variations)

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Particulars` | `SavingTransactionForm.tsx:64`, `OpenPL.tsx:121`, `SavingStatement.tsx:134`, `RDStatement.tsx:128`, `FDStatement.tsx:135`, `MemberStatement.tsx:155` |
| 2 | `PARTICULARS` | `OpenTrialBalance.tsx:112`, `DefineTrialBalance.tsx:197` |
| 3 | `Particulars (Income / Expense Head)` | `DefinePL.tsx:205` |
| 4 | `Description` | `VoucherPaymentForm.tsx:121`, `ReceiptForm.tsx:71`, `PassBookPrinting.tsx:147`, `ReceiptPaymentVoucher.tsx:518`, `AccountClosingRegister.tsx:209` |
| 5 | `Description / Ledger Head` | `PaymentVoucherForm.tsx:83` |
| 6 | `DESCRIPTION / PARTICULARS` | `MemberDetailLedger.tsx:344` |
| 7 | `Narration` | `PassTransactionsTable.tsx:153`, `FDInterestVoucherPosting.tsx:424`, `LoanContributionsRegister.tsx:198` |
| 8 | `Row Narration` | `JournalTransferForm.tsx:183` |
| 9 | `Administrator Narration` | `LoanPaymentForm.tsx:318` |
| 10 | `Primary Narration` | `ReceiptPaymentVoucher.tsx:234` |
| 11 | `Archive Narration` | `DetailLedger.tsx:260` |
| 12 | `NARRATIVE DESCRIPTION` | `GeneralLedger.tsx:359` |
| 13 | `Transaction Description / Narration` | `MemberLedger.tsx:202` |
| 14 | `PARTICULARS / NARRATION` | `MemberLedgerReport.tsx:430` |
| 15 | `Archival Purpose` | `NewLoanDisbursed.tsx:313` |
| 16 | `Remarks` | `ImportDemandListForm.tsx:94`, `MemberMaster.tsx:1165` |

> **✅ STANDARD: `Narration` (transaction tables), `Particulars` (financial statements), `Remarks` (user notes)**

---

## 🔟 INTEREST RATE / RATE LABELING

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Interest Rate` | `FDWithdrawalInterestPaymentForm.tsx:275`, `LienAccountInformation.tsx:199`, `RecurringDetails.tsx:210`, `LoanContributionsRegister.tsx:434` |
| 2 | `Interest Rate (%)` | `Calculator.tsx:536`, `InterestCalculation.tsx:202`, `PassRdAccount.tsx:172`, `ModifyFDForm.tsx:251` |
| 3 | `Rate %` | `LoanSanctionForm.tsx:293` |
| 4 | `Rate` | `FDInterestVoucherPosting.tsx:179,313` |
| 5 | `Rate (%)` | `DividendPaymentForm.tsx:69` |
| 6 | `Yield Rate (% P.A.)` | `UpdateSavingInterest.tsx:324` |
| 7 | `Base Interest Rate (%)` | `LoanPaymentForm.tsx:520` |
| 8 | `Penal Interest Rate (%)` | `LoanPaymentForm.tsx:528` |
| 9 | `Interest Logic` | `FixedDepositForm.tsx:284` |
| 10 | `Annual Fund Interest Rate (%)` | `ModifyBusinessRules.tsx:512` |

> **✅ STANDARD: `Interest Rate (%)` (general), `Rate (%)` (table columns for brevity)**

---

## 1️⃣1️⃣ AMOUNT / INSTALLMENT LABELING

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Amount` | `SavingTransactionForm.tsx:71`, `FDInterestVoucherPosting.tsx:178`, `DividendPaid.tsx:186` |
| 2 | `Sanction Amount` | `LoanSanctionForm.tsx:271`, `LoanPaymentForm.tsx:201` |
| 3 | `Approved Sanction Amt.` | `LoanPaymentForm.tsx:502` |
| 4 | `Installment Amt` | `LoanSanctionForm.tsx:328` |
| 5 | `Installment Amt.` | `LoanPaymentForm.tsx:209` |
| 6 | `Actual Amount` | `LoanPaymentForm.tsx:255` |
| 7 | `Principal Amount` | `FDWithdrawalInterestPaymentForm.tsx:267` |
| 8 | `Trans Amount` | `PassTransactionsTable.tsx:99` |
| 9 | `Receipt Amount` | `ReceiptForm.tsx:85` |
| 10 | `Debit Amount` | `PaymentVoucherForm.tsx:97` |
| 11 | `Credit Amount` | `VoucherPaymentForm.tsx:127` |
| 12 | `Demand Amt` | `ImportDemandListForm.tsx:73` |
| 13 | `Div Amt` | `DividendWarrant.tsx:166` |
| 14 | `Capital Deployed` | `NewLoanDisbursed.tsx:287` |
| 15 | `Aggregate Interest Shield` | `MemberBalance.tsx:577` |
| 16 | `Op. Balance` | `UpdateSavingInterest.tsx:498` |
| 17 | `BALANCE` | `UpdationLedgerPostingForm.tsx:52` |
| 18 | `Current Balance` | `DividendPaymentForm.tsx:61` |

> **✅ STANDARD: `Amount` (generic), `Sanction Amount` / `Installment Amount` (loan-specific), `Balance` (for balance fields)**

---

## 1️⃣2️⃣ CHEQUE / REF NO LABELING

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Cheque / Ref No.` | `VoucherPaymentForm.tsx:360`, `ReceiptForm.tsx:342`, `DividendPaymentForm.tsx:264`, `FixedDepositForm.tsx:391`, `FDWithdrawalInterestPaymentForm.tsx:425`, `LoanPaymentForm.tsx:287` |
| 2 | `Instrument / Cheque Reference` | `JournalTransferForm.tsx:304` |
| 3 | `Cheque No.` | `PassTransactionsTable.tsx:114` |
| 4 | `Cheque No` | `DividendWarrant.tsx:167` |
| 5 | `Instrument No` | `ReceiptPaymentVoucher.tsx:202` |
| 6 | `CertNo` | `FDInterestVoucherPosting.tsx:177` |

> **✅ STANDARD: `Cheque / Ref No` (forms), `Cheque No` (table columns)**

---

## 1️⃣3️⃣ SR. NO / SERIAL NUMBER

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `SR.` | `ShareWarrantPrinting.tsx:111` |
| 2 | `Sr.No` | `DefinePL.tsx:198` |
| 3 | `RD Sr.No` | `PaymentVoucherForm.tsx:112` |
| 4 | `Sr.No/EPF/P.NO` | `MemberMaster.tsx:587` |

> **✅ STANDARD: `Sr. No` (consistent period and space)**

---

## 1️⃣4️⃣ MEMBER NAME (In Tables)

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Member Name` | `MemberLoanDetail.tsx:148`, `CompulsoryDepositForm.tsx:53` |
| 2 | `Name` | `PassTransactionsTable.tsx:67`, `ImportDemandListForm.tsx:62`, `JournalTransferForm.tsx:114` |
| 3 | `Member Full Name` | `ShareWarrantPrinting.tsx:133` |
| 4 | `Full Legal Name` | `VotersWithdrawalList.tsx:205` |
| 5 | `Client Name` | `YearlyMemberStatement.tsx:213` |
| 6 | `Member Details` | `DividendWarrant.tsx:158` |
| 7 | `Member` | `InterestListCDMDSHRt.tsx:173`, `DividendPaid.tsx:170` |

> **✅ STANDARD: `Member Name` (tables), `Name` (where context implies member)**

---

## 1️⃣5️⃣ LOAN TYPE / CLASSIFICATION

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Loan Type` | `VoucherPaymentForm.tsx:77`, `LoanPaymentForm.tsx:190`, `SuretyRegisterReport.tsx:78`, `LienAccountInformation.tsx:212` |
| 2 | `Loan Instrument Type` | `Calculator.tsx:478` |
| 3 | `Asset Classification` | `MemberLoanLedger.tsx:213`, `NewLoanDisbursed.tsx:150` |
| 4 | `Asset Identity` | `NewLoanDisbursed.tsx:276` |
| 5 | `Loan Category / Account Name` | `LoanNilCertificate.tsx:184` |

> **✅ STANDARD: `Loan Type`**

---

## 1️⃣6️⃣ DEPOSIT TYPE / CLASSIFICATION

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `Deposit Type` | `InterestListCDMDSHRt.tsx:241` |
| 2 | `Deposit Classification` | `FixedDepositForm.tsx:198` |
| 3 | `Settlement Type` | `FDWithdrawalInterestPaymentForm.tsx:171` |

> **✅ STANDARD: `Deposit Type`**

---

## 1️⃣7️⃣ RANGE FILTER LABELS (From / To)

| # | Current Term | File → Line |
|---|-------------|-------------|
| 1 | `From Member` / `To Member` | `InterestReceivableReceivedStatement.tsx:284,293` |
| 2 | `From Member No` / `To Member No` | `AccountBalance.tsx:295,313` |
| 3 | `"Starting member no."` / `"Ending member no."` | `MemberLoanDetail.tsx:360,376` (placeholders) |
| 4 | `From Date` / `To Date` | (used in many places — **consistent** ✅) |
| 5 | `Date Range` | `PassBookPrinting.tsx:268`, `DividendWarrant.tsx:198` |
| 6 | `Date Period` | `DividendPaid.tsx:247` |
| 7 | `"Start Date"` / `"End Date"` | `DetailLedger.tsx:403,410` (placeholders) |

> **✅ STANDARD: `From Member No` / `To Member No`, `From Date` / `To Date`, `Date Range` (for date pickers)**

---

## 1️⃣8️⃣ ERROR / VALIDATION MESSAGES

| # | Current Message | File(s) |
|---|-----------------|---------|
| 1 | `"Please enter a member number"` | `MemberBalance.tsx:126` |
| 2 | `"Please enter member number"` | `RecoveryDetails.tsx:89`, `ShareCertificate.tsx:73`, `RecurringDetails.tsx:73`, `FixedDepositCertificate.tsx:74`, `LoanContributionsRegister.tsx:89`, `LoanNilCertificate.tsx:37`, `InterestCertificate.tsx:39` |
| 3 | `"Please enter Member No and Date Range"` | `MemberDetailLedger.tsx:96` |
| 4 | `"Please enter Member From and To range"` | `SuretyRegisterReport.tsx:51` |
| 5 | `"Please enter member identification number"` | `PassBookPrinting.tsx:100` |
| 6 | `"Identity Required: Please enter member code"` | `MemberLoanLedger.tsx:119` |
| 7 | `"Member not found. Please check the member number."` | `PrematureInformationRD.tsx:116`, `PrematureInformationSB.tsx:113` |
| 8 | `"Please identify a member via ID or Search"` | `MemberLedger.tsx:89` |

> **✅ STANDARD: `"Please enter Member No"` (empty), `"Member not found"` (not found), `"Please enter Member No and date range"` (missing range)**

---

## 1️⃣9️⃣ TYPOS & BROKEN LABELS

| # | Issue | Current Text | File → Line |
|---|-------|-------------|-------------|
| 1 | **Triple 'e' typo** | `Nomineee Address` | `MemberMaster.tsx:1127` |
| 2 | **Missing space** | `MembershipDate` (should be `Membership Date`) | `MemberMaster.tsx:959` |
| 3 | **Abbreviation inconsistency** | `LastPayDate` (camelCase, no space) | `FDInterestVoucherPosting.tsx:180` |
| 4 | **Abbreviation inconsistency** | `Last IntPaid Date` (inconsistent abbrev) | `FDInterestVoucherPosting.tsx:333` |
| 5 | **Abbreviation inconsistency** | `Int Payment Mode` | `FDInterestVoucherPosting.tsx:345` |
| 6 | **Mixed casing** | `HEAD NAME` (all caps) | `UpdationLedgerPostingForm.tsx:46` |
| 7 | **Overly creative** | `Aggregate Interest Shield` | `MemberBalance.tsx:577` |
| 8 | **Overly creative** | `Capital Deployed` (means Loan Amount) | `NewLoanDisbursed.tsx:287` |
| 9 | **Overly creative** | `Recovery Cycle` (means Installments) | `NewLoanDisbursed.tsx:300` |
| 10 | **Abbreviation** | `Vcr Type` (means Voucher Type) | `ReceiptPaymentVoucher.tsx:393` |

---

## ✅ COMPLETE STANDARD TERMINOLOGY GUIDE

### Identity Fields
| Concept | Standard Label | Standard Placeholder |
|---------|---------------|---------------------|
| Member's unique number | **Member No** | `"Enter Member No"` |
| Member's name | **Member Name** | `"Member Name"` |
| Account's unique number | **Account No** | `"Enter Account No"` |
| GL/Accounting head | **Account Head** | `"Select Account Head"` |
| Voucher unique number | **Voucher No** | `"Enter Voucher No"` |

### Organization Fields
| Concept | Standard Label |
|---------|---------------|
| Wing/Division dropdown | **Wing** |
| Office/Branch dropdown | **Office** |

### Transaction Fields
| Concept | Standard Label |
|---------|---------------|
| Cash/Cheque/Transfer mode | **Payment Mode** |
| Cheque or reference number | **Cheque / Ref No** |
| The date column in tables | **Date** |
| Interest rate fields | **Interest Rate (%)** |
| Narrative / description | **Narration** (transactions), **Particulars** (statements) |
| Serial number | **Sr. No** |

### Financial Fields
| Concept | Standard Label |
|---------|---------------|
| Loan classification | **Loan Type** |
| Deposit classification | **Deposit Type** |
| Amount (generic) | **Amount** |
| Installment | **Installment Amount** |
| Sanctioned amount | **Sanction Amount** |
| Balance | **Balance** |

### Range Filters
| Concept | Standard Label |
|---------|---------------|
| Start member | **From Member No** |
| End member | **To Member No** |
| Start date | **From Date** |
| End date | **To Date** |

### Error Messages
| Scenario | Standard Message |
|----------|-----------------|
| Empty member no | `"Please enter Member No"` |
| Empty member + date | `"Please enter Member No and date range"` |
| Member not found | `"Member not found"` |

---

## 📁 TOTAL FILES REQUIRING CHANGES: **~60+ files**

### By Module:
| Module | Files Affected |
|--------|:-------------:|
| Masters | 12 |
| Transactions | 15 |
| Reports | 30+ |
| Utility | 6 |
| Administration | 6 |
| Shared Components | 2 |

---

## 🚀 NEXT STEPS

1. **Review & approve** the standard terms above
2. I will apply fixes **module by module**, starting with the most-used screens
3. Each fix will be a single file edit, no behavior changes — labels/placeholders/messages only

**Awaiting your approval to begin standardization!**
