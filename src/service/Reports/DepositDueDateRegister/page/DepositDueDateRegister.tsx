import React, { useState } from 'react';

const DepositDueDateRegister: React.FC = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [accountType, setAccountType] = useState('all');
  const [showMatured, setShowMatured] = useState(true);
  const [showUnmatured, setShowUnmatured] = useState(true);

  const handleSearch = () => {
    // TODO: Implement search functionality
    console.log('Searching deposit due date register with:', { 
      fromDate, 
      toDate,
      accountType,
      showMatured,
      showUnmatured
    });
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Deposit Due Date Register</h2>
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account Type</label>
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="all">All Types</option>
              <option value="fd">Fixed Deposit</option>
              <option value="rd">Recurring Deposit</option>
              <option value="mis">Monthly Income Scheme</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="showMatured"
              checked={showMatured}
              onChange={(e) => setShowMatured(e.target.checked)}
              className="h-4 w-4 text-blue-600 rounded"
            />
            <label htmlFor="showMatured" className="ml-2 text-sm text-gray-700">
              Show Matured Accounts
            </label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="showUnmatured"
              checked={showUnmatured}
              onChange={(e) => setShowUnmatured(e.target.checked)}
              className="h-4 w-4 text-blue-600 rounded"
            />
            <label htmlFor="showUnmatured" className="ml-2 text-sm text-gray-700">
              Show Unmatured Accounts
            </label>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Show
          </button>
          <button className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">
            Print
          </button>
          <button className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
            Export to Excel
          </button>
        </div>
        
        {/* Results Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full bg-white border">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border">Account No</th>
                <th className="py-2 px-4 border">Member Name</th>
                <th className="py-2 px-4 border">Account Type</th>
                <th className="py-2 px-4 border">Deposit Amount</th>
                <th className="py-2 px-4 border">Maturity Amount</th>
                <th className="py-2 px-4 border">Deposit Date</th>
                <th className="py-2 px-4 border">Maturity Date</th>
                <th className="py-2 px-4 border">Status</th>
              </tr>
            </thead>
            <tbody>
              {/* Sample data row */}
              <tr>
                <td className="py-2 px-4 border text-center">No data available</td>
                <td className="py-2 px-4 border text-center"></td>
                <td className="py-2 px-4 border text-center"></td>
                <td className="py-2 px-4 border text-center"></td>
                <td className="py-2 px-4 border text-center"></td>
                <td className="py-2 px-4 border text-center"></td>
                <td className="py-2 px-4 border text-center"></td>
                <td className="py-2 px-4 border text-center"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DepositDueDateRegister;
