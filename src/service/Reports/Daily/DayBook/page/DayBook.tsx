import React from 'react';
import { useDayBook } from '../hooks/useDayBook';
import { DayBookProps } from '../interfaces';

// Main component
const DayBook: React.FC<DayBookProps> = ({ 
  date = new Date(), 
  onPrint, 
  onScreenView 
}) => {
  const { entries } = useDayBook([]);
  
  const formattedDate = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Day - Book</h1>
      </div>
      
      {/* Financial Year Section */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-700 mb-2">Fin. Year</h2>
        <div className="flex justify-between items-center">
          <span className="font-medium text-gray-800">{formattedDate}</span>
          <div className="flex space-x-2">
            <button 
              className="px-4 py-1 bg-blue-100 text-blue-700 rounded text-sm font-medium hover:bg-blue-200 transition-colors"
              onClick={onScreenView}
            >
              Screen
            </button>
            <button 
              className="px-4 py-1 bg-blue-100 text-blue-700 rounded text-sm font-medium hover:bg-blue-200 transition-colors"
              onClick={onPrint}
            >
              Printer
            </button>
          </div>
        </div>
      </div>
      
      {/* Divider */}
      <hr className="border-t border-gray-300 my-4" />
      
      {/* Society Info */}
      <div className="mb-6 text-center">
        <h3 className="text-lg font-semibold text-gray-800">
          Expat Karmchari Co-Operative Credit Society Limited.
        </h3>
        <p className="text-gray-600">
          Avenue A, Sahakari Sadan, Sector-6, AT Post: Bhilai Nagar, Dist: DURG-490006
        </p>
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">MB No</th>
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Voucher</th>
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Amount</th>
              <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">User</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="border border-gray-300 px-4 py-3 text-center text-gray-500 italic">
                  No entries available
                </td>
              </tr>
            ) : (
              entries.map((entry, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="border border-gray-300 px-4 py-2 text-gray-700">{entry.mbNo}</td>
                  <td className="border border-gray-300 px-4 py-2 text-gray-700">{entry.name}</td>
                  <td className="border border-gray-300 px-4 py-2 text-gray-700">{entry.voucher}</td>
                  <td className="border border-gray-300 px-4 py-2 text-gray-700">{entry.amount}</td>
                  <td className="border border-gray-300 px-4 py-2 text-gray-700">{entry.user}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DayBook;