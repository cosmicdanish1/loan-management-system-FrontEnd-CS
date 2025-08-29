import React, { useState } from 'react';

const PassBookPrinting: React.FC = () => {
  const [memberId, setMemberId] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [printCopies, setPrintCopies] = useState(1);
  const [includeZeroBalance, setIncludeZeroBalance] = useState(false);

  const handleSearch = () => {
    // TODO: Implement search functionality
    console.log('Searching pass book details with:', { 
      memberId, 
      accountNo,
      fromDate, 
      toDate,
      printCopies,
      includeZeroBalance
    });
  };

  const handlePrint = () => {
    // TODO: Implement print functionality
    console.log('Printing pass book with', printCopies, 'copies');
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Pass Book Printing</h2>
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Member ID</label>
            <div className="flex">
              <input
                type="text"
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full p-2 border rounded-l"
                placeholder="Enter Member ID"
              />
              <button className="bg-gray-200 px-3 rounded-r">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account No</label>
            <div className="flex">
              <input
                type="text"
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value)}
                className="w-full p-2 border rounded-l"
                placeholder="Enter Account No"
              />
              <button className="bg-gray-200 px-3 rounded-r">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Print Copies</label>
            <input
              type="number"
              min="1"
              max="10"
              value={printCopies}
              onChange={(e) => setPrintCopies(parseInt(e.target.value) || 1)}
              className="w-full p-2 border rounded"
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={includeZeroBalance}
                onChange={(e) => setIncludeZeroBalance(e.target.checked)}
                className="h-4 w-4 text-blue-600 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Include Zero Balance Transactions</span>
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
          <button 
            onClick={handlePrint}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Print
          </button>
          <button className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600">
            Preview
          </button>
        </div>
        
        {/* Results Section */}
        <div className="mt-6 border rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Pass Book Details</h3>
            <div className="text-sm text-gray-500">
              <span>Account Status: </span>
              <span className="font-medium text-green-600">Active</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-500">Member Name</p>
              <p className="font-medium">-</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Account No</p>
              <p className="font-medium">-</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Account Type</p>
              <p className="font-medium">-</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Opening Balance</p>
              <p className="font-medium">-</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Current Balance</p>
              <p className="font-medium">-</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Last Transaction</p>
              <p className="font-medium">-</p>
            </div>
          </div>
          
          {/* Transactions Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="py-2 px-4 border">Date</th>
                  <th className="py-2 px-4 border">Particulars</th>
                  <th className="py-2 px-4 border">Vch. No</th>
                  <th className="py-2 px-4 border">Debit</th>
                  <th className="py-2 px-4 border">Credit</th>
                  <th className="py-2 px-4 border">Balance</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={6} className="py-4 text-center text-gray-500">
                    No transactions found for the selected criteria
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PassBookPrinting;
