import React, { useState } from 'react';

const AccountBalance: React.FC = () => {
  const [asOnDate, setAsOnDate] = useState('');
  const [accountType, setAccountType] = useState('all');
  const [showZeroBalance, setShowZeroBalance] = useState(false);

  const handleSearch = () => {
    // TODO: Implement search functionality
    console.log('Searching account balance with:', { 
      asOnDate, 
      accountType,
      showZeroBalance
    });
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Account Balance</h2>
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">As On Date</label>
            <input
              type="date"
              value={asOnDate}
              onChange={(e) => setAsOnDate(e.target.value)}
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
              <option value="all">All Accounts</option>
              <option value="savings">Savings Account</option>
              <option value="fd">Fixed Deposit</option>
              <option value="rd">Recurring Deposit</option>
              <option value="loan">Loan Account</option>
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showZeroBalance}
                onChange={(e) => setShowZeroBalance(e.target.checked)}
                className="h-4 w-4 text-blue-600 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Show Zero Balance Accounts</span>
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
                <th className="py-2 px-4 border">Opening Balance</th>
                <th className="py-2 px-4 border">Debit</th>
                <th className="py-2 px-4 border">Credit</th>
                <th className="py-2 px-4 border">Closing Balance</th>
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
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AccountBalance;
