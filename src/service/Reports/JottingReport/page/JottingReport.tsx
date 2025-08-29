import React, { useState } from 'react';

const JottingReport: React.FC = () => {
  const [voucherType, setVoucherType] = useState('');
  const [voucherNo, setVoucherNo] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const handleSearch = () => {
    // TODO: Implement search functionality
    console.log('Searching jotting report with:', { 
      voucherType, 
      voucherNo, 
      fromDate, 
      toDate 
    });
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Jotting Report</h2>
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Voucher Type</label>
            <select
              value={voucherType}
              onChange={(e) => setVoucherType(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="">All Types</option>
              <option value="payment">Payment</option>
              <option value="receipt">Receipt</option>
              <option value="journal">Journal</option>
              <option value="contra">Contra</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Voucher No</label>
            <input
              type="text"
              value={voucherNo}
              onChange={(e) => setVoucherNo(e.target.value)}
              className="w-full p-2 border rounded"
              placeholder="Voucher No"
            />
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
        </div>
        
        {/* Results Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full bg-white border">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border">Date</th>
                <th className="py-2 px-4 border">Vch. Type</th>
                <th className="py-2 px-4 border">Vch. No</th>
                <th className="py-2 px-4 border">Particulars</th>
                <th className="py-2 px-4 border">Debit</th>
                <th className="py-2 px-4 border">Credit</th>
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
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default JottingReport;
