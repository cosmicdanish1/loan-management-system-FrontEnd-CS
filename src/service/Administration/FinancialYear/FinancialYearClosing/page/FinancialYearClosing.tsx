import React from 'react';
import { X, Calendar, TrendingDown } from 'lucide-react';

// Types
interface FinancialYearState {
  startDate: string;
  endDate: string;
  isWindowOpen: boolean;
}

interface FinancialYearProps {
  isOpen?: boolean;
  onClose?: () => void;
  initialStartDate?: string;
  initialEndDate?: string;
}

// Custom Hook
const useFinancialYear = (
  initialStartDate: string = '01-Apr-2015',
  initialEndDate: string = '31-Mar-2016'
) => {
  const [state, setState] = React.useState<FinancialYearState>({
    startDate: initialStartDate,
    endDate: initialEndDate,
    isWindowOpen: false
  });

  const closeWindow = React.useCallback(() => {
    setState(prev => ({ ...prev, isWindowOpen: false }));
  }, []);

  return {
    state,
    closeWindow
  };
};

// Main Component - Year Ending Window
const YearEndingWindow: React.FC<FinancialYearProps> = ({
  isOpen: controlledIsOpen,
  onClose,
  initialStartDate = '01-Apr-2015',
  initialEndDate = '31-Mar-2016'
}) => {
  const {
    state,
    closeWindow
  } = useFinancialYear(initialStartDate, initialEndDate);

  // Use controlled or internal state
  const isWindowOpen = controlledIsOpen !== undefined ? controlledIsOpen : state.isWindowOpen;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      closeWindow();
    }
  };

  if (!isWindowOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Window - Matching screenshot style */}
      <div className="bg-white border-2 border-slate-400 shadow-2xl rounded-lg overflow-hidden w-full max-w-lg">
        {/* Title Bar - Blue gradient matching screenshot */}
        <div className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 px-4 py-3 flex justify-between items-center border-b border-blue-700">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-white" />
            <h1 className="text-white font-bold text-sm tracking-widest uppercase">
              YEAR ENDING
            </h1>
          </div>
          <button
            onClick={handleClose}
            className="text-white hover:bg-white/20 p-1.5 rounded transition-colors"
            aria-label="Close window"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content - Matching screenshot layout */}
        <div className="p-6 bg-gradient-to-b from-slate-50 to-white">
          {/* Financial Year Ending Section */}
          <div className="mb-6">
            <h2 className="text-purple-700 font-bold text-lg mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Financial Year Ending
              <span className="text-purple-400 font-normal">........................</span>
            </h2>

            {/* Date Fields - Matching screenshot layout */}
            <div className="space-y-4">
              {/* Start Date */}
              <div className="flex items-center gap-6">
                <label className="text-purple-700 font-semibold text-base min-w-[100px]">
                  Start Date
                </label>
                <div className="bg-white border-2 border-slate-400 px-4 py-2 rounded shadow-sm">
                  <span className="text-blue-600 font-bold text-base">
                    {state.startDate}
                  </span>
                </div>
              </div>

              {/* End Date */}
              <div className="flex items-center gap-6">
                <label className="text-purple-700 font-semibold text-base min-w-[100px]">
                  End Date
                </label>
                <div className="bg-white border-2 border-slate-400 px-4 py-2 rounded shadow-sm">
                  <span className="text-blue-600 font-bold text-base">
                    {state.endDate}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800 text-sm">
              <strong>Financial Year Period:</strong> This shows the current financial year period for year-end closing operations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Component
const FinancialYearClosing = () => {
  const [showWindow, setShowWindow] = React.useState(true);

  const handleClose = () => {
    console.log('Year Ending window closed');
    setShowWindow(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 flex items-center justify-center p-4">
      {!showWindow && (
        <div className="text-center">
          <div className="bg-white rounded-lg shadow-xl border border-slate-300 p-8 max-w-md">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4">
              <TrendingDown className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">
              Financial Year Closing
            </h2>
            <p className="text-slate-600 mb-6">
              View financial year ending details and period information
            </p>
            <button
              onClick={() => setShowWindow(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
            >
              Open Year Ending Window
            </button>
          </div>
        </div>
      )}

      <YearEndingWindow
        isOpen={showWindow}
        onClose={handleClose}
        initialStartDate="01-Apr-2015"
        initialEndDate="31-Mar-2016"
      />
    </div>
  );
};

export default FinancialYearClosing;
