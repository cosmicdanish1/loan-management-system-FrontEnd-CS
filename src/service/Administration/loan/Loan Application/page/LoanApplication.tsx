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

  // State for selected member data
  const [selectedMember, setSelectedMember] = React.useState<any>(null);
  const [memberLoanCases, setMemberLoanCases] = React.useState<any[]>([]);
  const [isLoadingLoanCases, setIsLoadingLoanCases] = React.useState(false);

  // Function to fetch member's loan cases
  const fetchMemberLoanCases = async (memberNo: string) => {
    if (!memberNo) {
      console.log('⚠️ FRONTEND: fetchMemberLoanCases called with empty memberNo');
      return;
    }
    
    console.log(`📤 FRONTEND: Fetching loan cases for member ${memberNo}...`);
    setIsLoadingLoanCases(true);
    try {
      const url = `http://localhost:3000/api/v1/members/${memberNo}/loan-cases`;
      console.log('Fetch URL:', url);
      
      const response = await fetch(url);
      console.log('Response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log(`✅ FRONTEND: Fetched response:`, result);
        
        // Extract the data array from the response
        const loanCases = result.data || result || [];
        console.log(`✅ FRONTEND: Extracted ${loanCases.length} loan cases:`, loanCases);
        setMemberLoanCases(loanCases);
      } else {
        console.error('❌ FRONTEND: Failed to fetch loan cases, status:', response.status);
        setMemberLoanCases([]);
      }
    } catch (error) {
      console.error('❌ FRONTEND: Error fetching loan cases:', error);
      setMemberLoanCases([]);
    } finally {
      setIsLoadingLoanCases(false);
    }
  };

  // Listen for member selection from lookup window
  React.useEffect(() => {
    if (window.electronAPI) {
      const handleMemberSelected = (memberData: any) => {
        console.log('Received member data:', memberData);
        // Store the full member data
        setSelectedMember(memberData);
        // Update the member number in loan details
        updateLoanDetails('memberNo', memberData.memberNo);
        // Fetch loan cases for this member
        fetchMemberLoanCases(memberData.memberNo);
      };

      // Subscribe to member-selected events
      window.electronAPI.ipcRenderer?.on('member-selected', handleMemberSelected);

      // Cleanup on unmount
      return () => {
        window.electronAPI.ipcRenderer?.removeAllListeners('member-selected');
      };
    }
  }, [updateLoanDetails]);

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

  // Generate next sequential loan case number from backend
  const generateNextLoanCaseNo = async (): Promise<string> => {
    try {
      const response = await fetch('http://localhost:3000/api/v1/members/generate/loan-case-number');
      if (response.ok) {
        const data = await response.json();
        return data.loanCaseNo;
      } else {
        throw new Error('Failed to generate loan case number');
      }
    } catch (error) {
      console.error('Error generating loan case number:', error);
      // Fallback to timestamp-based generation
      const timestamp = Date.now().toString();
      return timestamp.slice(-5);
    }
  };

  const handleSave = async () => {
    console.log('=== FRONTEND: Save Button Clicked ===');
    console.log('Current state:', state);
    console.log('Selected member:', selectedMember);

    // Validate required fields
    if (!state.loanDetails.memberNo) {
      console.error('❌ Validation failed: No member number');
      alert('❌ Please select a member');
      return;
    }
    if (!state.loanDetails.loanType) {
      console.error('❌ Validation failed: No loan type');
      alert('❌ Please select a loan type');
      return;
    }
    if (!state.loanDetails.loanAmount) {
      console.error('❌ Validation failed: No loan amount');
      alert('❌ Please enter loan amount');
      return;
    }
    if (!state.loanDetails.reason) {
      console.error('❌ Validation failed: No reason');
      alert('❌ Please enter reason for loan');
      return;
    }

    console.log('✅ All validations passed');

    try {
      let finalLoanCaseNo = state.loanDetails.loanCaseNo;
      let isNewCase = !finalLoanCaseNo;

      // Prepare loan data for backend
      const loanApplicationData = {
        memberNo: state.loanDetails.memberNo,
        loanType: state.loanDetails.loanType,
        loanCaseNo: finalLoanCaseNo, // Can be empty - backend will generate
        loanAmount: state.loanDetails.loanAmount,
        reason: state.loanDetails.reason,
        applDate: state.loanDetails.applDate,
        formNumber: state.loanDetails.formNumber
      };

      console.log('📤 FRONTEND: Sending loan application to backend...');
      console.log('URL: http://localhost:3000/api/v1/members/loan-application');
      console.log('Method: POST');
      console.log('Data:', JSON.stringify(loanApplicationData, null, 2));

      // Save to backend
      const response = await fetch('http://localhost:3000/api/v1/members/loan-application', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loanApplicationData)
      });

      console.log('📥 FRONTEND: Received response from backend');
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ FRONTEND: Backend returned error');
        console.error('Error response:', errorText);
        throw new Error(`Failed to save loan application: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ FRONTEND: Backend response:', result);
      
      // Extract loan case number from response (handle both direct and wrapped responses)
      finalLoanCaseNo = result.loanCaseNo || result.data?.loanCaseNo || result.data;
      console.log('✅ FRONTEND: Extracted loan case number:', finalLoanCaseNo);
      console.log('Generated/Used Loan Case No:', finalLoanCaseNo);

      // Update the loan case number in state
      updateLoanDetails('loanCaseNo', finalLoanCaseNo);

      // Refresh loan cases for this member
      console.log('🔄 FRONTEND: Refreshing loan cases...');
      await fetchMemberLoanCases(state.loanDetails.memberNo);

      // Show success dialog
      const dialogMessage = isNewCase
        ? `✅ Loan Application Saved Successfully!\n\n` +
          `🆕 New Loan Case Number: ${finalLoanCaseNo}\n` +
          `👤 Member: ${selectedMember?.name || 'N/A'}\n` +
          `🔢 Member No: ${selectedMember?.memberNo || 'N/A'}\n` +
          `💰 Loan Type: ${state.loanDetails.loanType}\n` +
          `💵 Amount: ₹${state.loanDetails.loanAmount}`
        : `✅ Loan Application Updated Successfully!\n\n` +
          `📋 Loan Case Number: ${finalLoanCaseNo}\n` +
          `👤 Member: ${selectedMember?.name || 'N/A'}\n` +
          `🔢 Member No: ${selectedMember?.memberNo || 'N/A'}\n` +
          `💰 Loan Type: ${state.loanDetails.loanType}\n` +
          `💵 Amount: ₹${state.loanDetails.loanAmount}`;

      alert(dialogMessage);

      console.log('✅ FRONTEND: Loan application saved successfully!');
    } catch (error: any) {
      console.error('❌ FRONTEND: Error saving loan application');
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('Full error:', error);
      alert(`❌ Failed to save loan application.\n\nError: ${error.message}\n\nCheck console for details.`);
    }
  };

  const renderTabContent = () => {
    switch (state.activeTab) {
      case 'loan-details':
        return (
          <LoanDetailsTab
            loanDetails={state.loanDetails}
            employeeDetails={state.employeeDetails}
            selectedMember={selectedMember}
            memberLoanCases={memberLoanCases}
            isLoadingLoanCases={isLoadingLoanCases}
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