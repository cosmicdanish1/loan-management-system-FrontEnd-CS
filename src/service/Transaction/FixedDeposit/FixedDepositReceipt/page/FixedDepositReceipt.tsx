import React, { useCallback } from 'react';
import { useFixedDepositForm } from '../hooks/useFixedDepositForm';
import type { FixedDepositFormData } from '../types/fixedDeposit.types';

const FixedDepositReceipt: React.FC = () => {
  const {
    formData,
    errors,
    updateField,
    resetForm,
    handlePrint
  } = useFixedDepositForm();
  
  // Handle numeric input changes
  const handleNumericChange = useCallback((field: keyof FixedDepositFormData, value: string) => {
    updateField(field, value === '' ? 0 : Number(value));
  }, [updateField]);
  
  // Handle text input changes
  const handleTextChange = useCallback((field: keyof FixedDepositFormData, value: string) => {
    updateField(field, value);
  }, [updateField]);

  return (
    <div className="max-w-2xl mx-auto p-6 bg-gray-100 min-h-screen">
      <div className="bg-white border-2 border-gray-400 rounded-lg shadow-lg">
        {/* Header */}
        <div className="bg-blue-600 text-white px-4 py-2 rounded-t-lg">
          <h1 className="text-lg font-semibold">Fixed Deposit Certificate Printing</h1>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-4">
          {/* Member No */}
          <div className="flex items-center space-x-4">
            <label className="w-40 text-gray-700 font-medium">Member No</label>
            <div className="flex-1">
              <input
                type="text"
                value={formData.memberNo}
                onChange={(e) => handleTextChange('memberNo', e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
                placeholder="Enter member number"
              />
              <span className="text-red-500 ml-2">*</span>
              {errors.memberNo && (
                <div className="text-red-500 text-sm mt-1">{errors.memberNo}</div>
              )}
            </div>
          </div>

          {/* Account Number */}
          <div className="flex items-center space-x-4">
            <label className="w-40 text-gray-700 font-medium">Account Number</label>
            <div className="flex-1 relative">
              <input
                type="text"
                value={formData.accountNumber}
                onChange={(e) => handleTextChange('accountNumber', e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500 pr-8"
                placeholder="Enter account number"
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              {errors.accountNumber && (
                <div className="text-red-500 text-sm mt-1">{errors.accountNumber}</div>
              )}
            </div>
          </div>

          {/* Deposit Amount */}
          <div className="flex items-center space-x-4">
            <label className="w-40 text-gray-700 font-medium">Deposit Amount</label>
            <div className="flex-1">
              <input
                type="number"
                step="0.01"
                value={formData.depositAmount || ''}
                onChange={(e) => handleNumericChange('depositAmount', e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500 text-right"
                placeholder="0.00"
              />
              {errors.depositAmount && (
                <div className="text-red-500 text-sm mt-1">{errors.depositAmount}</div>
              )}
            </div>
          </div>

          {/* Deposit Period */}
          <div className="flex items-center space-x-4">
            <label className="w-40 text-gray-700 font-medium">Deposit Period</label>
            <div className="flex-1">
              <select
                value={formData.depositPeriod}
                onChange={(e) => handleTextChange('depositPeriod', e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
              >
                <option value="">Select period</option>
                <option value="6">6 Months</option>
                <option value="12">12 Months</option>
                <option value="24">24 Months</option>
                <option value="36">36 Months</option>
                <option value="60">60 Months</option>
              </select>
              {errors.depositPeriod && (
                <div className="text-red-500 text-sm mt-1">{errors.depositPeriod}</div>
              )}
            </div>
          </div>

          {/* Interest Rate */}
          <div className="flex items-center space-x-4">
            <label className="w-40 text-gray-700 font-medium">Interest Rate</label>
            <div className="flex-1">
              <input
                type="number"
                step="0.01"
                value={formData.interestRate || ''}
                onChange={(e) => handleNumericChange('interestRate', e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500 text-right"
                placeholder="0.00"
              />
              {errors.interestRate && (
                <div className="text-red-500 text-sm mt-1">{errors.interestRate}</div>
              )}
            </div>
          </div>

          {/* Maturity Amount */}
          <div className="flex items-center space-x-4">
            <label className="w-40 text-gray-700 font-medium">Maturity Amount</label>
            <div className="flex-1">
              <input
                type="number"
                step="0.01"
                value={formData.maturityAmount}
                readOnly
                className="w-full px-3 py-2 border-2 border-gray-300 rounded bg-gray-100 text-right"
              />
            </div>
          </div>

          {/* Deposit Date */}
          <div className="flex items-center space-x-4">
            <label className="w-40 text-gray-700 font-medium">Deposit Date</label>
            <div className="flex-1">
              <input
                type="date"
                value={formData.depositDate}
                onChange={(e) => handleTextChange('depositDate', e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
              />
              {errors.depositDate && (
                <div className="text-red-500 text-sm mt-1">{errors.depositDate}</div>
              )}
            </div>
          </div>

          {/* Maturity Date */}
          <div className="flex items-center space-x-4">
            <label className="w-40 text-gray-700 font-medium">Maturity Date</label>
            <div className="flex-1">
              <input
                type="date"
                value={formData.maturityDate}
                readOnly
                className="w-full px-3 py-2 border-2 border-gray-300 rounded bg-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Print</span>
          </button>
          
          <button
            onClick={resetForm}
            className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Cancel</span>
          </button>
          
          <button
            onClick={() => window.close()}
            className="flex items-center space-x-2 px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Exit</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FixedDepositReceipt;