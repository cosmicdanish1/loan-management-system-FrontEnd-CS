import React from 'react';
import type { FC } from 'react';
import type { LoanPaymentProps } from '../types';
import useLoanPayment from '../hooks/useLoanPayment';

const LoanPayment: FC<LoanPaymentProps> = () => {
  const {
    state,
    updateField,
    updateMember,
    updateHead,
    updateChequeDetails,
    addPaymentEntry,
    removePaymentEntry
  } = useLoanPayment();

  return (
    <div className="w-full max-w-7xl mx-auto p-4 bg-gray-100">
      <div className="bg-gradient-to-r from-blue-400 to-blue-600 text-white p-3 rounded-t-lg">
        <h1 className="text-lg font-semibold">Loan Payment</h1>
      </div>
      
      <div className="bg-white border border-gray-300 p-4 space-y-4">
        {/* Top Section - Loan Details */}
        <div className="grid grid-cols-12 gap-4 items-center">
          <div className="col-span-2">
            <label className="block text-sm text-gray-700 mb-1">Loan Type</label>
            <select 
              className="w-full border border-gray-400 px-2 py-1 text-sm"
              value={state.loanType}
              onChange={(e) => updateField('loanType', e.target.value)}
            >
              <option value="">Select...</option>
            </select>
          </div>
          
          <div className="col-span-2">
            <label className="block text-sm text-gray-700 mb-1">Loan Case No</label>
            <div className="flex">
              <input 
                type="text"
                className="flex-1 border border-gray-400 px-2 py-1 text-sm bg-blue-100"
                value={state.loanCaseNo}
                onChange={(e) => updateField('loanCaseNo', e.target.value)}
              />
              <button className="border border-gray-400 px-2 py-1 bg-gray-200 text-sm">▼</button>
            </div>
          </div>
          
          <div className="col-span-3 text-center">
            <label className="block text-sm text-gray-700 mb-1">No Of Inst / Inst Amount</label>
            <div className="text-sm text-gray-600">-</div>
          </div>
          
          <div className="col-span-3 text-right">
            <label className="block text-sm text-gray-700 mb-1">Sanction Loan Amount</label>
            <div className="text-sm text-gray-600">-</div>
          </div>
          
          <div className="col-span-2 text-right">
            <button className="bg-gray-300 border border-gray-400 px-4 py-1 text-sm">Sign</button>
          </div>
        </div>

        {/* Member Section */}
        <div className="border border-gray-400 p-3 bg-gray-50">
          <div className="flex items-center mb-2">
            <span className="text-sm font-medium text-gray-700 mr-4">Member</span>
          </div>
          
          <div className="grid grid-cols-12 gap-4 text-sm">
            <div className="col-span-2">
              <div className="text-gray-600 mb-1">Member No</div>
              <div className="text-blue-600 font-medium">MBNo</div>
            </div>
            
            <div className="col-span-4">
              <div className="text-gray-600 mb-1">Name</div>
              <div className="text-blue-600 font-medium">Name</div>
            </div>
            
            <div className="col-span-6 text-right">
              <div className="text-gray-600 mb-1">Sign</div>
            </div>
          </div>
          
          <div className="grid grid-cols-12 gap-4 text-sm mt-3">
            <div className="col-span-2">
              <div className="text-gray-600 mb-1">Sanction Amount</div>
              <div className="text-blue-600 font-medium">Amount</div>
            </div>
            
            <div className="col-span-2">
              <div className="text-gray-600 mb-1">Office No</div>
            </div>
            
            <div className="col-span-3">
              <div className="text-gray-600 mb-1">SubDivision</div>
              <div className="text-blue-600 font-medium">SubDivision</div>
            </div>
          </div>
          
          <div className="grid grid-cols-12 gap-4 text-sm mt-3">
            <div className="col-span-1">
              <div className="text-gray-600 mb-1">Head</div>
            </div>
            
            <div className="col-span-2">
              <div className="text-blue-600 font-medium">HCode</div>
            </div>
            
            <div className="col-span-3">
              <div className="text-blue-600 font-medium">HName</div>
            </div>
          </div>
        </div>

        {/* Mode of Payment */}
        <div className="border border-gray-400 p-3 bg-gray-50">
          <div className="text-sm font-medium text-gray-700 mb-3">Mode Of Payment</div>
          
          <div className="grid grid-cols-12 gap-4 items-center">
            <div className="col-span-3 flex space-x-6">
              <label className="flex items-center">
                <input 
                  type="radio" 
                  name="paymentMode" 
                  value="CASH"
                  checked={state.paymentMode === 'CASH'}
                  onChange={(e) => updateField('paymentMode', e.target.value as 'CASH' | 'BANK')}
                  className="mr-2"
                />
                <span className="text-sm">CASH</span>
              </label>
              
              <label className="flex items-center">
                <input 
                  type="radio" 
                  name="paymentMode" 
                  value="BANK"
                  checked={state.paymentMode === 'BANK'}
                  onChange={(e) => updateField('paymentMode', e.target.value as 'CASH' | 'BANK')}
                  className="mr-2"
                />
                <span className="text-sm">BANK</span>
              </label>
            </div>
            
            <div className="col-span-3">
              <label className="block text-sm text-gray-600 mb-1">Actual Amount</label>
              <div className="text-lg font-bold text-blue-600">0</div>
            </div>
            
            <div className="col-span-3">
              <label className="block text-sm text-gray-600 mb-1">Bank Bal</label>
              <div className="text-lg font-bold text-blue-600">0</div>
            </div>
          </div>

          {/* Cheque Details */}
          <div className="mt-4 border border-gray-300 p-3 bg-white">
            <div className="text-sm font-medium text-gray-600 mb-3">Cheque Details</div>
            
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Date :</label>
                <div className="flex">
                  <input 
                    type="text"
                    value={state.chequeDetails.date}
                    onChange={(e) => updateChequeDetails({ date: e.target.value })}
                    className="flex-1 border border-gray-400 px-2 py-1 text-sm"
                  />
                  <button className="border border-gray-400 px-2 py-1 bg-gray-200">▼</button>
                </div>
              </div>
              
              <div className="col-span-3">
                <label className="block text-sm text-gray-600 mb-1">Cheque No</label>
                <input 
                  type="text"
                  value={state.chequeDetails.chequeNo}
                  onChange={(e) => updateChequeDetails({ chequeNo: e.target.value })}
                  className="w-full border border-gray-400 px-2 py-1 text-sm"
                />
              </div>
              
              <div className="col-span-4">
                <label className="block text-sm text-gray-600 mb-1">Bank</label>
                <select 
                  value={state.chequeDetails.bank}
                  onChange={(e) => updateChequeDetails({ bank: e.target.value })}
                  className="w-full border border-gray-400 px-2 py-1 text-sm"
                >
                  <option value="">Select Bank...</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Entries Table */}
        <div className="border border-gray-400">
          <div className="bg-gray-200 grid grid-cols-12 gap-0 text-sm font-medium text-gray-700">
            <div className="col-span-1 border-r border-gray-400 p-2">Sr No</div>
            <div className="col-span-2 border-r border-gray-400 p-2">Code</div>
            <div className="col-span-4 border-r border-gray-400 p-2">Name</div>
            <div className="col-span-2 border-r border-gray-400 p-2">R/P</div>
            <div className="col-span-3 p-2">Amount</div>
          </div>
          
          <div className="bg-green-100 min-h-16 border-t border-gray-400">
            {/* Payment entries would be rendered here */}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-12 gap-4 mt-4">
          <div className="col-span-8">
            <label className="block text-sm text-gray-600 mb-1">Narration</label>
            <textarea 
              className="w-full border border-gray-400 px-2 py-1 text-sm h-16 resize-none"
              value={state.narration}
              onChange={(e) => updateField('narration', e.target.value)}
            />
          </div>
          
          <div className="col-span-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Receipt</span>
              <span className="text-lg font-bold text-blue-600">{state.totalReceipt}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Payment</span>
              <span className="text-lg font-bold text-blue-600">{state.totalPayment}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoanPayment;