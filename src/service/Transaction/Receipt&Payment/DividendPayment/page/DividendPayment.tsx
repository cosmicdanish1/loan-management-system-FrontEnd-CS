import React, { useCallback } from 'react';
import { useDividendForm } from '../hooks/useDividendForm';
import { formatCurrency, formatDate } from '../utils/validation';
import type { PaymentMode, DividendRecord } from '../types/dividend.types';

const DividendPayment: React.FC = () => {
  const {
    formData,
    updateField,
    updateChequeDetails,
    addDividendRecord,
    updateDividendRecord,
    removeDividendRecord,
    calculateDividend,
    resetForm,
  } = useDividendForm();

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    // Add form submission logic here
    console.log('Form submitted:', formData);
    alert('Dividend payment submitted successfully!');
  }, [formData]);

  const handleReset = useCallback(() => {
    if (window.confirm('Are you sure you want to reset the form? All changes will be lost.')) {
      resetForm();
    }
  }, [resetForm]);

  return (
    <div className="max-w-6xl mx-auto p-4 bg-gray-100">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header */}
        <div className="bg-blue-300 px-4 py-2 border border-gray-400 flex justify-between items-center">
          <h1 className="text-lg font-bold text-gray-800">Dividend Payment</h1>
          <div className="space-x-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
            >
              Reset
            </button>
            <button
              type="submit"
              className="px-4 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
            >
              Save
            </button>
          </div>
        </div>

      {/* Main Form Container */}
      <div className="bg-gray-200 border border-gray-400 p-4">
        {/* Member Details and Transaction Date Section */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-8">
            <div>
              <label className="block font-semibold mb-1">
                Member No. <span className="text-blue-500">*</span>
              </label>
              <input
                type="text"
                value={formData.memberNo}
                onChange={(e) => updateField('memberNo', e.target.value)}
                className="px-2 py-1 border border-gray-400 bg-white w-48"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <label className="font-semibold">Trans Date</label>
            <span className="px-3 py-1 bg-blue-100 border border-gray-400 font-semibold">
              {formatDate(formData.transDate)}
            </span>
          </div>
        </div>

        {/* Sub Division */}
        <div className="mb-6">
          <label className="block font-semibold mb-1">
            Sub Division <span className="text-blue-500">*</span>
          </label>
          <input
            type="text"
            value={formData.subDivision}
            onChange={(e) => updateField('subDivision', e.target.value)}
            className="px-2 py-1 border border-gray-400 bg-white w-64"
          />
        </div>

        {/* Mode of Payment Section */}
        <div className="border border-gray-400 p-4 mb-6">
          <div className="font-semibold mb-3">Mode Of Payment</div>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-8">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="paymentMode"
                  value="cash"
                  checked={formData.paymentMode === 'cash'}
                  onChange={() => updateField('paymentMode', 'cash')}
                  className="mr-2"
                />
                <span className="font-semibold">CASH</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="paymentMode"
                  value="bank"
                  checked={formData.paymentMode === 'bank'}
                  onChange={() => updateField('paymentMode', 'bank')}
                  className="mr-2"
                />
                <span className="font-semibold">BANK</span>
              </label>
              <div className="flex items-center space-x-2">
                <label className="font-semibold">Actual Amount</label>
                <input
                  type="number"
                  value={formData.actualAmount}
                  onChange={(e) => updateField('actualAmount', parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className="px-2 py-1 border border-gray-400 w-20 text-center font-bold text-blue-600"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold">Bank Bal</span>
              <span className="font-bold text-lg text-blue-600">
                {formatCurrency(formData.bankBal)}
              </span>
            </div>
          </div>

          {/* Cheque Details - Only show when payment mode is bank */}
          {formData.paymentMode === 'bank' && (
            <div className="border border-gray-400 p-3 bg-gray-50 mt-4">
              <div className="font-semibold mb-2">Cheque Details</div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    value={formData.chequeDetails.date}
                    onChange={(e) => updateChequeDetails('date', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-400 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Cheque No</label>
                  <input
                    type="text"
                    value={formData.chequeDetails.chequeNo}
                    onChange={(e) => updateChequeDetails('chequeNo', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-400"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Bank</label>
                  <select
                    value={formData.chequeDetails.bank}
                    onChange={(e) => updateChequeDetails('bank', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-400 bg-white"
                  >
                    <option value="">Select Bank</option>
                    <option value="SBI">State Bank of India</option>
                    <option value="HDFC">HDFC Bank</option>
                    <option value="ICICI">ICICI Bank</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dividend Records Table */}
        <div className="border border-gray-400 mb-6">
          <div className="grid grid-cols-4 bg-gray-300 border-b border-gray-400">
            <div className="p-3 font-semibold border-r border-gray-400">WR NO</div>
            <div className="p-3 font-semibold border-r border-gray-400">BALANCE</div>
            <div className="p-3 font-semibold border-r border-gray-400">RATE</div>
            <div className="p-3 font-semibold">DIVIDEND</div>
          </div>
          
          {formData.dividendRecords.map((record: DividendRecord, index: number) => (
            <div key={index} className="grid grid-cols-4 border-b border-gray-400">
              <input
                type="text"
                value={record.wrNo}
                onChange={(e) => updateDividendRecord(index, 'wrNo', e.target.value)}
                className="p-3 border-r border-gray-400 bg-white w-full"
                placeholder="WR Number"
                required
              />
              <div className="relative">
                <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                <input
                  type="number"
                  value={record.balance || ''}
                  onChange={(e) => {
                    updateDividendRecord(index, 'balance', parseFloat(e.target.value) || 0);
                    calculateDividend(index);
                  }}
                  className="p-3 pl-6 border-r border-gray-400 bg-white w-full text-right"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
              </div>
              <div className="relative">
                <input
                  type="number"
                  value={record.rate || ''}
                  onChange={(e) => {
                    updateDividendRecord(index, 'rate', parseFloat(e.target.value) || 0);
                    calculateDividend(index);
                  }}
                  className="p-3 pr-6 border-r border-gray-400 bg-white w-full text-right"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
                <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500">%</span>
              </div>
              <div className="p-3 bg-gray-50 font-semibold text-right pr-6">
                {formatCurrency(record.dividend)}
              </div>
            </div>
          ))}
          
          {/* Empty rows for visual spacing */}
          {/* Total Row */}
          <div className="grid grid-cols-4 border-b border-gray-400 bg-gray-100">
            <div className="p-3 font-semibold border-r border-gray-400">Total</div>
            <div className="p-3 font-semibold border-r border-gray-400 text-right pr-6">
              {formatCurrency(formData.dividendRecords.reduce((sum: number, r: DividendRecord) => sum + (r.balance || 0), 0))}
            </div>
            <div className="p-3 font-semibold border-r border-gray-400 text-right pr-6">
                {formData.dividendRecords.length > 0 
                ? (formData.dividendRecords.reduce((sum: number, r: DividendRecord) => sum + (r.rate || 0), 0) / formData.dividendRecords.length).toFixed(2) + '%'
                : '0.00%'}
            </div>
            <div className="p-3 font-semibold text-right pr-6 text-blue-600">
              {formatCurrency(formData.dividendRecords.reduce((sum: number, r: DividendRecord) => sum + (r.dividend || 0), 0))}
            </div>
          </div>
          
          {/* Action buttons */}
          <div className="p-2 bg-gray-100 flex space-x-2">
            <button
              type="button"
              onClick={addDividendRecord}
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
            >
              Add Record
            </button>
            {formData.dividendRecords.length > 1 && (
              <button
                type="button"
                onClick={() => removeDividendRecord(formData.dividendRecords.length - 1)}
                className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
              >
                Remove Last
              </button>
            )}
          </div>
        </div>

        {/* Narration Section */}
        <div className="border border-gray-400">
          <div className="p-2 font-semibold bg-gray-300 border-b border-gray-400">
            Narration
          </div>
          <textarea
            value={formData.narration}
            onChange={(e) => updateField('narration', e.target.value)}
            className="w-full h-24 p-3 bg-white resize-none"
            placeholder="Enter narration details..."
          />
        </div>
        
        {/* Footer Buttons */}
        <div className="flex justify-end space-x-4 mt-6">
          <button
            type="button"
            onClick={handleReset}
            className="px-6 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Save & Print
          </button>
        </div>
      </div>
      </form>
    </div>
  );
};

export default DividendPayment;