import React from 'react';
import { X, Calendar, TrendingDown } from 'lucide-react';

// Main Component
const FinancialYearClosing = () => {
  const startDate = '01-Apr-2015';
  const endDate = '31-Mar-2016';

  const handleClose = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Custom Title Bar */}
      <div 
        className="bg-blue-500 px-3 py-2 flex justify-between items-center border-b border-blue-600 shadow-sm"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <div className="flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-white" />
          <h1 className="text-white font-bold text-sm">
            Year Ending
          </h1>
        </div>
        <button
          onClick={handleClose}
          className="text-white hover:bg-red-500 p-1 rounded transition-colors"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-3 bg-white">
        {/* Financial Year Ending Section */}
        <div className="mb-3">
          <h2 className="text-purple-700 font-bold text-sm mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Financial Year Ending
          </h2>

          {/* Date Fields */}
          <div className="space-y-3">
            {/* Start Date */}
            <div className="flex items-center gap-3">
              <label className="text-purple-700 font-semibold text-sm min-w-[100px]">
                Start Date
              </label>
              <div className="bg-white border border-slate-300 px-3 py-2 rounded shadow-sm">
                <span className="text-blue-600 font-bold text-sm">
                  {startDate}
                </span>
              </div>
            </div>

            {/* End Date */}
            <div className="flex items-center gap-3">
              <label className="text-purple-700 font-semibold text-sm min-w-[100px]">
                End Date
              </label>
              <div className="bg-white border border-slate-300 px-3 py-2 rounded shadow-sm">
                <span className="text-blue-600 font-bold text-sm">
                  {endDate}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded shadow-sm">
          <p className="text-blue-800 text-sm">
            <strong>Financial Year Period:</strong> This shows the current financial year period for year-end closing operations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FinancialYearClosing;
