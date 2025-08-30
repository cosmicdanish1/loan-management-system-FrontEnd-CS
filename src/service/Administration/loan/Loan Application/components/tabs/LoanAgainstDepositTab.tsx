// LoanAgainstDepositTab.tsx
import React, { useEffect } from 'react';
import DataTable from './DataTable';
import { type LoanAgainstDeposit, type FDRDetail } from '../../types/fdr';
import type { TableColumn } from '../../types/table';
import { getUnitOptions, calculateMaturityAmount } from '../../utils/utilsloanApplication';

interface LoanAgainstDepositTabProps {
  loanAgainstDeposit: LoanAgainstDeposit;
  onLoanAgainstDepositChange: (isEnabled: boolean) => void;
  onFDRDetailsChange: (details: FDRDetail[]) => void;
}

const LoanAgainstDepositTab: React.FC<LoanAgainstDepositTabProps> = ({
  loanAgainstDeposit,
  onLoanAgainstDepositChange,
  onFDRDetailsChange
}) => {
  const fdrColumns: TableColumn<FDRDetail>[] = [
    { 
      key: 'lien', 
      header: 'Lien', 
      type: 'checkbox', 
      width: '80px' 
    },
    { 
      key: 'fdrNo', 
      header: 'FDR. No', 
      type: 'text', 
      width: '120px', 
      required: true 
    },
    { 
      key: 'accountNo', 
      header: 'Account No', 
      type: 'text', 
      width: '150px', 
      required: true 
    },
    { 
      key: 'depDate', 
      header: 'Dep.Date', 
      type: 'date', 
      width: '130px', 
      required: true 
    },
    { 
      key: 'period', 
      header: 'Period', 
      type: 'number', 
      width: '100px', 
      required: true 
    },
    { 
      key: 'unit', 
      header: 'Unit', 
      type: 'select', 
      width: '100px', 
      required: true,
      options: getUnitOptions()
    },
    { 
      key: 'rate', 
      header: 'Rate', 
      type: 'number', 
      width: '100px', 
      required: true 
    },
    { 
      key: 'amount', 
      header: 'Amount', 
      type: 'number', 
      width: '120px', 
      required: true 
    },
    { 
      key: 'matAmount', 
      header: 'Mat.Amount', 
      type: 'text', 
      width: '120px' 
    }
  ];

  // Auto-calculate maturity amount when amount, rate, period, or unit changes
  useEffect(() => {
    const updatedDetails = loanAgainstDeposit.fdrDetails.map(fdr => {
      const matAmount = calculateMaturityAmount(fdr.amount, fdr.rate, fdr.period, fdr.unit);
      return { ...fdr, matAmount };
    });
    
    // Only update if there are actual changes
    const hasChanges = updatedDetails.some((fdr, index) => 
      fdr.matAmount !== loanAgainstDeposit.fdrDetails[index]?.matAmount
    );
    
    if (hasChanges) {
      onFDRDetailsChange(updatedDetails);
    }
  }, [loanAgainstDeposit.fdrDetails, onFDRDetailsChange]);

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
      <div className="mb-6">
        <label className="flex items-center space-x-3">
          <input
            type="checkbox"
            checked={loanAgainstDeposit.isEnabled}
            onChange={(e) => onLoanAgainstDepositChange(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 focus:ring-2"
          />
          <span className="text-lg font-semibold text-gray-900">
            Loan Against FDR
          </span>
        </label>
        <p className="text-sm text-gray-600 mt-1 ml-7">
          Check this option if you want to apply for a loan against your Fixed Deposit Receipt
        </p>
      </div>

      {loanAgainstDeposit.isEnabled && (
        <div className="mt-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">
            Fixed Deposit Receipt Details
          </h4>
          
          <DataTable
            data={loanAgainstDeposit.fdrDetails}
            columns={fdrColumns}
            onDataChange={onFDRDetailsChange}
            showAddButton={true}
          />
          
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h5 className="text-sm font-medium text-blue-900 mb-2">Note:</h5>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Maturity amount is automatically calculated based on principal, rate, and period</li>
              <li>• Lien will be marked on the FDR for the loan amount</li>
              <li>• Maximum loan amount is typically 90% of the FDR value</li>
            </ul>
          </div>
        </div>
      )}

      {!loanAgainstDeposit.isEnabled && (
        <div className="mt-6 p-8 text-center text-gray-500">
          <p>Enable "Loan Against FDR" to configure Fixed Deposit Receipt details</p>
        </div>
      )}
    </div>
  );
};

export default LoanAgainstDepositTab;