// LoanApplication.tsx
import React, { useState } from 'react';
import { Save, Send, FileText } from 'lucide-react';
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

  const handleSave = () => {
    console.log('Saving loan application:', state);
    // Implement save logic here
  };

  const handleSubmit = () => {
    console.log('Submitting loan application:', state);
    // Implement submit logic here
  };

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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="w-6 h-6 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900">Loan Application</h1>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleSave}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <Save size={16} className="mr-2" />
                  Save Draft
                </button>
                
                <button
                  onClick={handleSubmit}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <Send size={16} className="mr-2" />
                  Submit Application
                </button>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="px-6">
            <TabNavigation
              activeTab={state.activeTab}
              onTabChange={setActiveTab}
            />
          </div>
        </div>

        {/* Tab Content */}
        <div className="transition-all duration-300 ease-in-out">
          {renderTabContent()}
        </div>

        {/* Footer */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div>
              <span className="font-medium">Application Status:</span> Draft
            </div>
            <div>
              <span className="font-medium">Last Modified:</span> {new Date().toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoanApplication;