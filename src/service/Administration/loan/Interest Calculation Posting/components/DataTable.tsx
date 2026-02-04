import React from 'react';
import type { DataTableProps } from '../types/types';

const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 border-r border-slate-200">
                Sr No
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 border-r border-slate-200">
                MB NO
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700 border-r border-slate-200">
                Name
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700 border-r border-slate-200">
                Open Bal
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700 border-r border-slate-200">
                Debit
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700 border-r border-slate-200">
                Credit
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700 border-r border-slate-200">
                Balance
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">
                Interest
              </th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((record, index) => (
                <tr 
                  key={record.srNo} 
                  className={`border-b border-slate-100 hover:bg-slate-50 transition-colors duration-150 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-slate-25'
                  }`}
                >
                  <td className="px-4 py-3 text-sm text-slate-600 border-r border-slate-100">
                    {record.srNo}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-slate-800 border-r border-slate-100">
                    {record.mbNo}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700 border-r border-slate-100">
                    {record.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-slate-600 border-r border-slate-100">
                    {formatCurrency(record.openBal)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-red-600 border-r border-slate-100">
                    {formatCurrency(record.debit)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-green-600 border-r border-slate-100">
                    {formatCurrency(record.credit)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-medium text-slate-800 border-r border-slate-100">
                    {formatCurrency(record.balance)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-medium text-blue-600">
                    {formatCurrency(record.interest)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center space-y-2">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="text-sm">No records found</p>
                    <p className="text-xs text-slate-400">Click "Print List" to load member records</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
