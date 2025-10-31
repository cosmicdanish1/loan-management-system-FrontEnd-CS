// LoanApplication.tsx
import React from 'react';
import TabNavigation from '../components/tabs/TabNavigation';
import LoanDetailsTab from '../components/tabs/LoanDetailsTab';
import NomineeDetailsTab from '../components/tabs/NomineeDetailsTab';
import LoanAgainstDepositTab from '../components/tabs/LoanAgainstDepositTab';
import { useLoanApplication } from '../hooks';
import type { LoanDetails, EmployeeDetail, NomineeDetail, FDRDetail } from '../types';

const LoanApplication: React.FC = () => {
  const {
    state,
    setActiveTab,
    updateLoanDetails,
    updateNomineeDetails,
    updateEmployeeDetails,
    updateLoanAgainstDeposit,
    updateFDRDetails
  } = useLoanApplication();

  // Type assertions for the update functions to match expected prop types
  const handleLoanDetailsChange = (field: string | number | symbol, value: string) => {
    updateLoanDetails(field as keyof LoanDetails, value);
  };

  const handleEmployeeDetailsChange = (details: EmployeeDetail[]) => {
    // Update employee details through the hook
    details.forEach((detail, index) => {
      (Object.keys(detail) as Array<keyof EmployeeDetail>).forEach((key) => {
        if (key !== 'id' && detail[key] !== undefined) {
          updateEmployeeDetails(index, key, String(detail[key]));
        }
      });
    });
  };

  const handleNomineeDetailsChange = (details: NomineeDetail[]) => {
    // Update nominee details through the hook
    details.forEach((detail, index) => {
      Object.entries(detail).forEach(([key, value]) => {
        if (key !== 'id') {
          updateNomineeDetails(index, key as keyof NomineeDetail, value as string);
        }
      });
    });
  };

  const handleLoanAgainstDepositChange = (isEnabled: boolean) => {
    updateLoanAgainstDeposit('isEnabled', isEnabled);
  };

  const handleFDRDetailsChange = (details: FDRDetail[]) => {
    // Update FDR details through the hook
    details.forEach((detail, index) => {
      Object.entries(detail).forEach(([key, value]) => {
        if (key !== 'id') {
          updateFDRDetails(index, key as keyof FDRDetail, value as string | boolean);
        }
      });
    });
  };

  const renderTabContent = () => {
    switch (state.activeTab) {
      case 'loan-details':
        return (
          <LoanDetailsTab
            loanDetails={state.loanDetails}
            employeeDetails={state.employeeDetails}
            onLoanDetailsChange={handleLoanDetailsChange}
            onEmployeeDetailsChange={handleEmployeeDetailsChange}
          />
        );

      case 'nominee-details':
        return (
          <NomineeDetailsTab
            nomineeDetails={state.nomineeDetails}
            onNomineeDetailsChange={handleNomineeDetailsChange}
          />
        );

      case 'loan-against-deposit':
        return (
          <LoanAgainstDepositTab
            loanAgainstDeposit={state.loanAgainstDeposit}
            onLoanAgainstDepositChange={handleLoanAgainstDepositChange}
            onFDRDetailsChange={handleFDRDetailsChange}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {/* Modern container with classic structure */}
      <div className="h-full bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modern title bar */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white px-6 py-4 border-b border-blue-800">
          <h1 className="text-xl font-semibold tracking-wide">Loan Application</h1>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-4 bg-slate-50 border-b border-slate-200">
          <TabNavigation
            activeTab={state.activeTab}
            onTabChange={setActiveTab}
          />
        </div>

        {/* Tab Content */}
        <div className="p-6 h-full overflow-auto bg-white">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default LoanApplication;