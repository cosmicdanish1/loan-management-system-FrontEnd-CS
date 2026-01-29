// LoanDetailsTab.tsx
import React from 'react';
import FormField from './FormField';
import { type LoanDetails } from '../../types';
import { getLoanTypeOptions } from '../../utils/utilsloanApplication';

interface LoanDetailsTabProps {
  loanDetails: LoanDetails;
  selectedMember?: any;
  memberLoanCases?: any[];
  isLoadingLoanCases?: boolean;
  onLoanDetailsChange: (field: keyof LoanDetails, value: string) => void;
  onLookup?: (field: 'memberNo' | 'surety1' | 'surety2') => void;
}

const LoanDetailsTab: React.FC<LoanDetailsTabProps> = ({
  loanDetails,
  selectedMember,
  memberLoanCases = [],
  isLoadingLoanCases = false,
  onLoanDetailsChange,
  onLookup
}) => {
  const [lastSpaceTime, setLastSpaceTime] = React.useState<number>(0);

  const handleMemberLookup = () => {
    // Open member lookup window
    console.log('Opening member lookup window...');
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
      console.log('Member lookup window opened');
    } else {
      console.error('window.electronAPI.openNewWindow is not available');
    }
  };

  const handleMemberNoClick = () => {
    handleMemberLookup();
  };

  const handleMemberNoKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const currentTime = Date.now();

    // Check for double space (two spaces within 500ms)
    if (e.key === ' ') {
      if (currentTime - lastSpaceTime < 500) {
        e.preventDefault();
        handleMemberLookup();
        setLastSpaceTime(0); // Reset
      } else {
        setLastSpaceTime(currentTime);
      }
    }
  };

  const handleMemberNoChange = (value: string) => {
    // Only allow numbers (no decimals, no letters)
    const numbersOnly = value.replace(/[^0-9]/g, '');
    onLoanDetailsChange('memberNo', numbersOnly);
  };

  // Handle loan case selection
  const handleLoanCaseChange = (value: string) => {
    onLoanDetailsChange('loanCaseNo', value);
  };

  // Handle loan type change with auto-population of loan amount
  const handleLoanTypeChange = (value: string) => {
    onLoanDetailsChange('loanType', value);

    // Auto-populate loan amount based on loan type
    let defaultAmount = '';
    let shouldAutoPopulate = false;

    switch (value.toUpperCase()) {
      case 'EMERGENCY':
        defaultAmount = '300000'; // 3 lakh for Emergency Loan
        shouldAutoPopulate = true;
        break;
      case 'REGULAR':
        defaultAmount = '1000000'; // 10 lakh for Regular Loan
        shouldAutoPopulate = true;
        break;
      case 'AGAINST':
        // For loan against deposit, keep current amount or set to empty
        // User will need to specify based on their deposit
        shouldAutoPopulate = false;
        break;
      default:
        // For any other loan type, don't auto-populate
        shouldAutoPopulate = false;
        break;
    }

    // Auto-populate the amount if we should and either no amount exists or user wants to use default
    if (shouldAutoPopulate && defaultAmount) {
      // Always set the default amount when loan type changes
      onLoanDetailsChange('loanAmount', defaultAmount);

      // Show a brief notification (optional - you can remove this if not needed)
      console.log(`Auto-populated loan amount: ₹${parseInt(defaultAmount).toLocaleString('en-IN')} for ${value} loan`);
    }
  };

  return (
    <div className="flex h-full gap-2">
      {/* Left Panel - Form Fields */}
      <div className="w-80 bg-slate-50 p-3 rounded border border-slate-200">
        <div className="space-y-2">
          <FormField
            label="Appl Date"
            name="applDate"
            type="date"
            value={loanDetails.applDate}
            onChange={(value: string) => onLoanDetailsChange('applDate', value)}
            required
          />

          <FormField
            label="Member No."
            name="memberNo"
            type="text"
            value={loanDetails.memberNo}
            onChange={handleMemberNoChange}
            onKeyDown={handleMemberNoKeyDown}
            onClick={() => {
              onLookup?.('memberNo');
              handleMemberNoClick();
            }}
            placeholder="Search MBNo (Click or F2)"
            required
          />

          <FormField
            label="Loan Type"
            name="loanType"
            type="select"
            value={loanDetails.loanType}
            onChange={handleLoanTypeChange}
            options={getLoanTypeOptions()}
            required
          />

          {/* Loan Case No. - Dropdown shows existing cases only */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Loan Case No.*
            </label>
            <select
              value={loanDetails.loanCaseNo}
              onChange={(e) => handleLoanCaseChange(e.target.value)}
              className={`w-full px-2 py-1.5 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm ${!selectedMember || isLoadingLoanCases
                ? 'bg-slate-50 text-slate-400 cursor-not-allowed'
                : loanDetails.loanCaseNo
                  ? 'bg-white text-slate-900'
                  : 'bg-white text-slate-600'
                }`}
              disabled={!selectedMember || isLoadingLoanCases}
            >
              <option value="" className="text-slate-600">
                {!selectedMember
                  ? "Select member first"
                  : isLoadingLoanCases
                    ? "Loading loan cases..."
                    : memberLoanCases.length > 0
                      ? "Select existing loan case"
                      : "Auto-generated on save"}
              </option>

              {/* Show existing loan cases if any */}
              {memberLoanCases.map((loanCase, index) => (
                <option key={index} value={loanCase.loanCaseNo} className="text-slate-900">
                  {loanCase.loanCaseNo} - {loanCase.loanType} (Bal: ₹{loanCase.balance})
                </option>
              ))}
            </select>

            {/* Helper text - more compact */}
            {isLoadingLoanCases && (
              <p className="text-xs text-blue-600 flex items-center gap-1">
                <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading...
              </p>
            )}
            {selectedMember && !isLoadingLoanCases && memberLoanCases.length === 0 && (
              <p className="text-xs text-green-600">
                ✓ Auto-generated on save
              </p>
            )}
            {selectedMember && !isLoadingLoanCases && memberLoanCases.length > 0 && !loanDetails.loanCaseNo && (
              <p className="text-xs text-amber-600">
                ⚠ Select existing or auto-generate new
              </p>
            )}
          </div>

          {/* Loan Amount with formatting and helper text */}
          <div className="space-y-1">
            <FormField
              label="Loan Amount"
              name="loanAmount"
              type="text"
              value={loanDetails.loanAmount}
              onChange={(value: string) => {
                // Only allow numbers
                const numbersOnly = value.replace(/[^0-9]/g, '');
                onLoanDetailsChange('loanAmount', numbersOnly);
              }}
              required
            />
            {/* Show formatted amount and helper text - more compact */}
            {loanDetails.loanAmount && (
              <div className="text-xs">
                <p className="text-blue-600 font-medium">
                  ₹{parseInt(loanDetails.loanAmount || '0').toLocaleString('en-IN')}
                </p>
                {loanDetails.loanType && (
                  <p className="text-slate-500 text-[10px]">
                    {loanDetails.loanType.toUpperCase() === 'EMERGENCY' &&
                      'Default: ₹3,00,000 - Editable'}
                    {loanDetails.loanType.toUpperCase() === 'REGULAR' &&
                      'Default: ₹10,00,000 - Editable'}
                    {loanDetails.loanType.toUpperCase() === 'AGAINST' &&
                      'Manual entry required'}
                  </p>
                )}
              </div>
            )}
          </div>

          <FormField
            label="Form Number"
            name="formNumber"
            type="text"
            value={loanDetails.formNumber}
            onChange={(value: string) => onLoanDetailsChange('formNumber', value)}
          />

          <FormField
            label="Reason"
            name="reason"
            type="textarea"
            value={loanDetails.reason}
            onChange={(value: string) => onLoanDetailsChange('reason', value)}
            required
          />

          {/* Guarantors Section */}
          <div className="pt-4 border-t border-slate-200 mt-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Guarantors Information</h4>
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-tight">Guarantor 01</label>
                  <button
                    onClick={() => {
                      onLookup?.('surety1');
                      handleMemberLookup();
                    }}
                    className="text-[10px] font-bold text-blue-600 hover:text-blue-700"
                  >
                    Lookup
                  </button>
                </div>
                <input
                  type="text"
                  value={loanDetails.surety1}
                  onChange={(e) => onLoanDetailsChange('surety1', e.target.value)}
                  className="w-full px-2 py-1.5 border border-slate-200 rounded bg-white text-xs font-bold text-slate-700 shadow-inner focus:border-blue-500 outline-none"
                  placeholder="MBNO"
                />
                {loanDetails.surety1Name && (
                  <p className="text-[10px] font-bold text-indigo-600 mt-0.5 truncate bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                    {loanDetails.surety1Name}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Member Information Display - Compact Grid */}
      <div className="flex-1 bg-gradient-to-br from-blue-50 to-slate-50 rounded border border-slate-200 p-2 shadow-sm">
        {selectedMember ? (
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className="mb-2 pb-1 border-b border-slate-300">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Member Information
              </h3>
            </div>

            {/* Compact Grid Layout - 2 columns with reduced spacing */}
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {/* Member Number */}
              <div className="col-span-2 bg-white rounded p-1.5 shadow-sm border border-slate-200">
                <label className="text-[10px] font-medium text-slate-500 uppercase">Member No.</label>
                <p className="text-sm font-bold text-blue-600">{selectedMember.memberNo}</p>
              </div>

              {/* Name */}
              <div className="col-span-2 bg-white rounded p-1.5 shadow-sm border border-slate-200">
                <label className="text-[10px] font-medium text-slate-500 uppercase">Name</label>
                <p className="text-sm font-semibold text-slate-800">{selectedMember.name}</p>
              </div>

              {/* Office */}
              <div className="col-span-2 bg-white rounded p-1.5 shadow-sm border border-slate-200">
                <label className="text-[10px] font-medium text-slate-500 uppercase">Office</label>
                <p className="text-xs text-slate-700">{selectedMember.officeNo}</p>
              </div>

              {/* Basic Pay */}
              <div className="bg-white rounded p-1.5 shadow-sm border border-slate-200">
                <label className="text-[10px] font-medium text-slate-500 uppercase">Basic Pay</label>
                <p className="text-xs font-medium text-green-600">₹{selectedMember.basicPay || '0'}</p>
              </div>

              {/* Date of Retire */}
              <div className="bg-white rounded p-1.5 shadow-sm border border-slate-200">
                <label className="text-[10px] font-medium text-slate-500 uppercase">Retire Date</label>
                <p className="text-xs text-slate-700">{selectedMember.dateOfRetire || 'N/A'}</p>
              </div>

              {/* Share Balance */}
              <div className="bg-white rounded p-1.5 shadow-sm border border-slate-200">
                <label className="text-[10px] font-medium text-slate-500 uppercase">Share Balance</label>
                <p className="text-xs font-medium text-blue-600">₹{selectedMember.shareBalance || '0'}</p>
              </div>

              {/* Regular Loan Balance */}
              <div className="bg-white rounded p-1.5 shadow-sm border border-slate-200">
                <label className="text-[10px] font-medium text-slate-500 uppercase">Regular Loan</label>
                <p className="text-xs font-medium text-orange-600">₹{selectedMember.regularLoanBal || '0'}</p>
              </div>

              {/* Emergency Loan Balance */}
              <div className="col-span-2 bg-white rounded p-1.5 shadow-sm border border-slate-200">
                <label className="text-[10px] font-medium text-slate-500 uppercase">Emergency Loan Balance</label>
                <p className="text-xs font-medium text-red-600">₹{selectedMember.emergencyLoanBal || '0'}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-3">
            <svg className="w-12 h-12 text-slate-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h4 className="text-slate-600 font-medium text-sm mb-1">No Member Selected</h4>
            <p className="text-slate-500 text-xs">Click Member No. to search</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanDetailsTab;
