// LoanDetailsTab.tsx
import React from 'react';
import FormField from './FormField';
import DataTable from './DataTable';
import { type LoanDetails, type EmployeeDetail, type TableColumn } from '../../types';
import { getLoanTypeOptions } from '../../utils/utilsloanApplication';

interface LoanDetailsTabProps {
  loanDetails: LoanDetails;
  employeeDetails: EmployeeDetail[];
  onLoanDetailsChange: (field: keyof LoanDetails, value: string) => void;
  onEmployeeDetailsChange: (details: EmployeeDetail[]) => void;
}

const LoanDetailsTab: React.FC<LoanDetailsTabProps> = ({
  loanDetails,
  employeeDetails,
  onLoanDetailsChange,
  onEmployeeDetailsChange
}) => {
  const [lastSpaceTime, setLastSpaceTime] = React.useState<number>(0);

  const handleMemberLookup = () => {
    // Open member lookup window
    if (window.electron) {
      window.electron.ipcRenderer.send('open-new-window', '/loan-application/member-lookup');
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

  const employeeColumns: TableColumn<EmployeeDetail>[] = [
    { key: 'mbNo', header: 'MB No.', type: 'text', width: '120px', required: true },
    { key: 'name', header: 'Name', type: 'text', width: '200px', required: true },
    { key: 'netSalary', header: 'Net Salary', type: 'number', width: '150px', required: true },
    { key: 'dateOfRetire', header: 'Date Of Retire', type: 'date', width: '150px' },
    { key: 'officeName', header: 'Office Name', type: 'text', width: '180px' },
    { key: 'address', header: 'Address', type: 'text', width: '250px' }
  ];

  return (
    <div className="flex h-full gap-3">
      {/* Left Panel - Form Fields */}
      <div className="w-96 bg-slate-50 p-4 rounded border border-slate-200">
        <div className="space-y-3">
          <FormField
            label="Appl Date"
            name="applDate"
            type="date"
            value={loanDetails.applDate}
            onChange={(value: string) => onLoanDetailsChange('applDate', value)}
            required
          />

          <div onClick={handleMemberNoClick} className="cursor-pointer">
            <FormField
              label="Member No."
              name="memberNo"
              type="text"
              value={loanDetails.memberNo}
              onChange={handleMemberNoChange}
              onKeyDown={handleMemberNoKeyDown}
              required
            />
          </div>

          <FormField
            label="Loan Type"
            name="loanType"
            type="select"
            value={loanDetails.loanType}
            onChange={(value: string) => onLoanDetailsChange('loanType', value)}
            options={getLoanTypeOptions()}
            required
          />

          <FormField
            label="Loan Case No."
            name="loanCaseNo"
            type="select"
            value={loanDetails.loanCaseNo}
            onChange={(value: string) => onLoanDetailsChange('loanCaseNo', value)}
            required
          />

          <FormField
            label="Loan Amount"
            name="loanAmount"
            type="text"
            value={loanDetails.loanAmount}
            onChange={(value: string) => onLoanDetailsChange('loanAmount', value)}
            required
          />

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
        </div>
      </div>

      {/* Right Panel - Data Table */}
      <div className="flex-1">
        <DataTable
          data={employeeDetails}
          columns={employeeColumns}
          onDataChange={onEmployeeDetailsChange}
          showAddButton={true}
        />
      </div>
    </div>
  );
};

export default LoanDetailsTab;