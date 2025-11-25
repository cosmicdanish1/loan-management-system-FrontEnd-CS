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

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving loan application:', state);
    // Here you would typically:
    // 1. Validate all required fields
    // 2. Send data to backend API
    // 3. Show success/error message
    alert('Save functionality will be implemented. Data logged to console.');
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
    <div className="h-screen bg-white flex flex-col">
      {/* Tab Navigation - directly at top, no redundant title */}
      <div className="px-3 pt-2 pb-0 bg-slate-50 border-b border-slate-200">
        <TabNavigation
          activeTab={state.activeTab}
          onTabChange={setActiveTab}
        />
      </div>

      {/* Tab Content - full width, minimal padding */}
      <div className="flex-1 p-3 overflow-auto bg-white">
        {renderTabContent()}
      </div>

      {/* Action Buttons - Fixed at bottom */}
      <div className="px-3 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => window.close()}
          className="px-6 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700 transition-colors"
        >
          Save
        </button>
      </div>
    </div>
  );
};

export default LoanApplication;