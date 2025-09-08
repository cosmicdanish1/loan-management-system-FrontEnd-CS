import React, { useCallback } from 'react';
import useDetailLedger from '../hooks/useLedger';
import { format } from 'date-fns';

interface DetailLedgerProps {
  initialHeadName?: string;
}

const DetailLedger: React.FC<DetailLedgerProps> = ({ initialHeadName = '' }) => {
  const {
    state,
    updateDateRange,
    updateHeadName,
    handlePrint,
    handleScreenView,
  } = useDetailLedger(initialHeadName);

  const { headName, fromDate, toDate, isLoading, error, entries, openingBalance, closingBalance } = state;

  const handleDateRangeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, field: 'fromDate' | 'toDate') => {
    const date = new Date(e.target.value);
    if (isNaN(date.getTime())) return;
    
    updateDateRange({
      fromDate: field === 'fromDate' ? date : fromDate,
      toDate: field === 'toDate' ? date : toDate,
    });
  }, [fromDate, toDate, updateDateRange]);

  const handleHeadNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    updateHeadName(e.target.value);
  }, [updateHeadName]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Error: </strong>
        <span className="block sm:inline">{error}</span>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Detail Ledger</h1>
          <div className="flex gap-2">
            <button
              onClick={handleScreenView}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <span>Screen View</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <span>Print</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="col-span-1">
            <label htmlFor="headName" className="block text-sm font-medium text-gray-700 mb-1">
              Head Name
            </label>
            <input
              type="text"
              id="headName"
              value={headName}
              onChange={handleHeadNameChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter head name"
            />
          </div>
          
          <div>
            <label htmlFor="fromDate" className="block text-sm font-medium text-gray-700 mb-1">
              From Date
            </label>
            <input
              type="date"
              id="fromDate"
              value={format(fromDate, 'yyyy-MM-dd')}
              onChange={(e) => handleDateRangeChange(e, 'fromDate')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label htmlFor="toDate" className="block text-sm font-medium text-gray-700 mb-1">
              To Date
            </label>
            <input
              type="date"
              id="toDate"
              value={format(toDate, 'yyyy-MM-dd')}
              onChange={(e) => handleDateRangeChange(e, 'toDate')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => {}}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Search
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Voucher No.
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Debit
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credit
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {/* Opening Balance */}
              <tr className="bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {format(fromDate, 'dd-MMM-yyyy')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  OPENING
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                  Opening Balance
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                  {openingBalance >= 0 ? formatCurrency(openingBalance) : ''}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                  {openingBalance < 0 ? formatCurrency(Math.abs(openingBalance)) : ''}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium text-right">
                  {formatCurrency(openingBalance)}
                </td>
              </tr>
              
              {/* Entries */}
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {format(entry.date, 'dd-MMM-yyyy')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {entry.voucherNo}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {entry.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                    {entry.debit ? formatCurrency(entry.debit) : ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                    {entry.credit ? formatCurrency(entry.credit) : ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium text-right">
                    {formatCurrency(entry.balance)}
                  </td>
                </tr>
              ))}
              
              {/* Closing Balance */}
              <tr className="bg-gray-100 font-semibold">
                <td colSpan={3} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  Closing Balance
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                  {closingBalance >= 0 ? formatCurrency(closingBalance) : ''}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                  {closingBalance < 0 ? formatCurrency(Math.abs(closingBalance)) : ''}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                  {formatCurrency(closingBalance)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DetailLedger;