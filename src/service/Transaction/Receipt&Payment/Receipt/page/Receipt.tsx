import React, { useCallback } from 'react';
import { useReceipt } from '../hooks/useReceipt';

const months = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
];

const years = Array.from({ length: 10 }, (_, i) => (new Date().getFullYear() + i).toString());

const Receipt: React.FC = () => {
  const {
    receiptData,
    setReceiptData,
    handleAddRow,
    handleUpdateRow,
    handleRemoveRow,
    handleSave,
    handleCancel,
    handleExit
  } = useReceipt();

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setReceiptData(prev => ({
      ...prev,
      [name]: value
    }));
  }, [setReceiptData]);

  const handleChequeDetailsChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setReceiptData(prev => ({
      ...prev,
      chequeDetails: {
        ...prev.chequeDetails,
        [name]: value
      }
    }));
  }, [setReceiptData]);

  return (
    <div className="w-full h-screen flex flex-col bg-gray-100 p-4">
      {/* Header */}
      <div className="bg-blue-300 px-4 py-2 border border-gray-400 flex justify-between items-center">
        <h1 className="text-lg font-bold text-gray-800">Receipt</h1>
        <div className="space-x-2">
          <button 
            onClick={handleSave}
            className="px-4 py-1 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Save
          </button>
          <button 
            onClick={handleCancel}
            className="px-4 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Cancel
          </button>
          <button 
            onClick={handleExit}
            className="px-4 py-1 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Main Form Container */}
      <div className="flex-1 overflow-auto p-4 bg-white border border-gray-300 rounded mt-2">
        {/* Receipt Type and Date Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-4">
            {/* Receipt Type */}
            <div className="flex items-center space-x-4">
              <span className="w-32">Receipt Type:</span>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="receiptType"
                    value="receipt"
                    checked={receiptData.receiptType === 'receipt'}
                    onChange={handleInputChange}
                    className="mr-1"
                  />
                  Receipt
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="receiptType"
                    value="general"
                    checked={receiptData.receiptType === 'general'}
                    onChange={handleInputChange}
                    className="mr-1"
                  />
                  General
                </label>
              </div>
            </div>

            {/* Member and Office */}
            <div className="flex items-center">
              <label className="w-32">Member No:</label>
              <input
                type="text"
                name="memberNo"
                value={receiptData.memberNo}
                onChange={handleInputChange}
                className="border rounded px-2 py-1 flex-1"
              />
              <button className="ml-2 px-2 py-1 bg-gray-200 rounded">...</button>
            </div>

            <div className="flex items-center">
              <label className="w-32">Office No:</label>
              <input
                type="text"
                name="officeNo"
                value={receiptData.officeNo}
                onChange={handleInputChange}
                className="border rounded px-2 py-1 flex-1"
              />
            </div>
          </div>

          {/* Month and Year */}
          <div className="space-y-4">
            <div className="flex items-center">
              <label className="w-32">Month:</label>
              <select
                name="month"
                value={receiptData.month}
                onChange={handleInputChange}
                className="border rounded px-2 py-1 flex-1"
              >
                {months.map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center">
              <label className="w-32">Year:</label>
              <select
                name="year"
                value={receiptData.year}
                onChange={handleInputChange}
                className="border rounded px-2 py-1 flex-1"
              >
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>
        </div>


        {/* Payment Details */}
        <div className="mb-6">
          <h3 className="font-semibold mb-2">Payment Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center">
                <label className="w-32">Payment Mode:</label>
                <select
                  name="paymentMode"
                  value={receiptData.paymentMode}
                  onChange={handleInputChange}
                  className="border rounded px-2 py-1 flex-1"
                >
                  <option value="cash">Cash</option>
                  <option value="bank">Bank</option>
                </select>
              </div>

              {receiptData.paymentMode === 'bank' && (
                <div className="border border-gray-400 p-3 bg-gray-50 mt-2 rounded">
                  <div className="font-semibold mb-2">Cheque Details</div>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cheque Date</label>
                      <input
                        type="date"
                        name="date"
                        value={receiptData.chequeDetails.date}
                        onChange={handleChequeDetailsChange}
                        className="w-full px-2 py-1 border border-gray-400 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cheque No</label>
                      <input
                        type="text"
                        name="chequeNo"
                        value={receiptData.chequeDetails.chequeNo}
                        onChange={handleChequeDetailsChange}
                        className="w-full px-2 py-1 border border-gray-400 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Bank</label>
                      <input
                        type="text"
                        name="bank"
                        value={receiptData.chequeDetails.bank}
                        onChange={handleChequeDetailsChange}
                        className="w-full px-2 py-1 border border-gray-400 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Customer Bank Name</label>
                      <input
                        type="text"
                        name="customerBankName"
                        value={receiptData.chequeDetails.customerBankName}
                        onChange={handleChequeDetailsChange}
                        className="w-full px-2 py-1 border border-gray-400 rounded"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Narration</label>
                <textarea
                  name="narration"
                  value={receiptData.narration}
                  onChange={handleInputChange}
                  className="w-full h-40 p-2 border border-gray-400 rounded"
                  placeholder="Enter narration here..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Balance Information Section */}
        <div className="bg-gray-100 border border-gray-400 p-3 mb-4 rounded">
          <div className="grid grid-cols-2 gap-2">
            <div className="font-semibold">Member No:</div>
            <div>{receiptData.memberNo || '-'}</div>
            
            <div className="font-semibold">Office No:</div>
            <div>{receiptData.officeNo || '-'}</div>
            
            <div className="font-semibold">Total Amount:</div>
            <div>{receiptData.totalAmount?.toFixed(2) || '0.00'}</div>
            
            <div className="font-semibold">Bank Balance:</div>
            <div>{receiptData.bankBal?.toFixed(2) || '0.00'}</div>
          </div>
        </div>

        {/* Items Table */}
        <div className="border border-gray-400 mb-4">
          <div className="flex justify-between items-center p-2 bg-gray-300 border-b border-gray-400">
            <h3 className="font-semibold">Items</h3>
            <button
              onClick={handleAddRow}
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              + Add Row
            </button>
          </div>
          <div className="grid grid-cols-4 bg-gray-200 border-b border-gray-400">
            <div className="p-2 font-semibold border-r border-gray-400">Code</div>
            <div className="p-2 font-semibold border-r border-gray-400">Name</div>
            <div className="p-2 font-semibold border-r border-gray-400">Amount</div>
            <div className="p-2 font-semibold">RD Sr.No</div>
          </div>
          {receiptData.items.length > 0 ? (
            receiptData.items.map((item, index) => (
              <div key={item.id} className="grid grid-cols-4 border-b border-gray-300 hover:bg-gray-50">
                <div className="p-2 border-r border-gray-300">
                  <input
                    type="text"
                    value={item.code}
                    onChange={(e) => handleUpdateRow(index, 'code', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded"
                  />
                </div>
                <div className="p-2 border-r border-gray-300">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleUpdateRow(index, 'name', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded"
                  />
                </div>
                <div className="p-2 border-r border-gray-300">
                  <input
                    type="number"
                    value={item.amount}
                    onChange={(e) => handleUpdateRow(index, 'amount', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-right"
                    step="0.01"
                  />
                </div>
                <div className="p-2 flex items-center justify-between">
                  <input
                    type="text"
                    value={item.rdSrNo}
                    onChange={(e) => handleUpdateRow(index, 'rdSrNo', e.target.value)}
                    className="w-24 px-2 py-1 border border-gray-300 rounded"
                  />
                  <button
                    onClick={() => handleRemoveRow(index)}
                    className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                    title="Remove item"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-gray-500">
              No items added yet. Click "+ Add Row" to add an item.
            </div>
          )}
          <div className="bg-gray-100 p-2 border-t border-gray-300">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                {receiptData.items.length} item{receiptData.items.length !== 1 ? 's' : ''} total
              </span>
              <span className="font-semibold">
                Total: {receiptData.totalAmount?.toFixed(2) || '0.00'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Receipt;