import React from 'react';
import { useDayBookSB } from '../hooks/useDayBookSB';
import { DayBookSavingProps } from '../interfaces';

// Main component
const DayBookSB: React.FC<DayBookSavingProps> = ({ 
  date = new Date(), 
  onCrystalReport, 
  onScreen, 
  onPrint,
  totalPages = 1
}) => {
  const { formatDate } = useDayBookSB();
  const formattedDate = formatDate(date);
  
  return (
    <div className="max-w-2xl mx-auto p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">DAY BOOK [SAVING]</h1>
      </div>
      
      {/* Date and Actions */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center">
            <span className="font-medium text-gray-700 mr-2">Date :</span>
            <span className="font-semibold text-gray-800">{formattedDate}</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-3 justify-between items-center">
          <div className="flex gap-2">
            <button 
              className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded text-sm font-medium hover:bg-blue-200 transition-colors border border-blue-200"
              onClick={onCrystalReport}
            >
              Crystal Report
            </button>
            <button 
              className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded text-sm font-medium hover:bg-blue-200 transition-colors border border-blue-200"
              onClick={onScreen}
            >
              Screen
            </button>
            <button 
              className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded text-sm font-medium hover:bg-blue-200 transition-colors border border-blue-200"
              onClick={onPrint}
            >
              Printer
            </button>
          </div>
          
          <div className="flex items-center">
            <span className="text-sm font-medium text-gray-700 mr-2">Total Pages</span>
            <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded border border-gray-300 text-sm font-medium">
              {totalPages}
            </span>
          </div>
        </div>
      </div>
      
      {/* Content area would go here */}
      <div className="border border-gray-300 rounded p-4 min-h-[200px] bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500 italic">Report content would be displayed here</p>
      </div>
    </div>
  );
};

export default DayBookSB;