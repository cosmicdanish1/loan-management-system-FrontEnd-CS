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
  const employeeColumns: TableColumn<EmployeeDetail>[] = [
    { key: 'mbNo', header: 'MB No.', type: 'text', width: '120px', required: true },
    { key: 'name', header: 'Name', type: 'text', width: '200px', required: true },
    { key: 'netSalary', header: 'Net Salary', type: 'number', width: '150px', required: true },
    { key: 'dateOfRetire', header: 'Date Of Retire', type: 'date', width: '150px' },
    { key: 'officeName', header: 'Office Name', type: 'text', width: '180px' },
    { key: 'address', header: 'Address', type: 'text', width: '250px' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Loan Details Form - Left Panel */}
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Loan Information</h3>
          
          <FormField
            label="Application Date"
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
            onChange={(value: string) => onLoanDetailsChange('memberNo', value)}
            required
          />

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
            type="text"
            value={loanDetails.loanCaseNo}
            onChange={(value: string) => onLoanDetailsChange('loanCaseNo', value)}
            required
          />

          <FormField
            label="Loan Amount"
            name="loanAmount"
            type="number"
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

      {/* Employee Details Table - Right Panel */}
      <div className="lg:col-span-2">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Details</h3>
          
          <DataTable
            data={employeeDetails}
            columns={employeeColumns}
            onDataChange={onEmployeeDetailsChange}
            showAddButton={true}
          />
        </div>
      </div>
    </div>
  );
};

export default LoanDetailsTab;