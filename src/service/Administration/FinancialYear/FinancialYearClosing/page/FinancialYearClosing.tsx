import React from 'react';
import { X, Folder } from 'lucide-react';

// Types
interface CarryForwardBalancesState {
  startDate: string;
  endDate: string;
  isProcessing: boolean;
  isWindowOpen: boolean;
}

interface DateRange {
  startDate: string;
  endDate: string;
}

interface CarryForwardProps {
  isOpen?: boolean;
  onClose?: () => void;
  onProcess?: (dateRange: DateRange) => void;
  initialStartDate?: string;
  initialEndDate?: string;
}

// Custom Hook
const useCarryForwardBalances = (
  initialStartDate: string = '01-Apr-2024',
  initialEndDate: string = '31-Mar-2025'
) => {
  const [state, setState] = React.useState<CarryForwardBalancesState>({
    startDate: initialStartDate,
    endDate: initialEndDate,
    isProcessing: false,
    isWindowOpen: false
  });

  const openWindow = React.useCallback(() => {
    setState(prev => ({ ...prev, isWindowOpen: true }));
  }, []);

  const closeWindow = React.useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      isWindowOpen: false, 
      isProcessing: false 
    }));
  }, []);

  const updateStartDate = React.useCallback((startDate: string) => {
    setState(prev => ({ ...prev, startDate }));
  }, []);

  const updateEndDate = React.useCallback((endDate: string) => {
    setState(prev => ({ ...prev, endDate }));
  }, []);

  const setProcessing = React.useCallback((isProcessing: boolean) => {
    setState(prev => ({ ...prev, isProcessing }));
  }, []);

  const processCarryForward = React.useCallback(async (onProcess?: (dateRange: DateRange) => void) => {
    if (!state.startDate || !state.endDate) return;

    setState(prev => ({ ...prev, isProcessing: true }));

    try {
      const dateRange: DateRange = {
        startDate: state.startDate,
        endDate: state.endDate
      };

      if (onProcess) {
        await onProcess(dateRange);
      }

      console.log('Carry Forward Balances processed:', dateRange);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error('Error processing carry forward:', error);
    } finally {
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  }, [state.startDate, state.endDate]);

  const validateDateRange = React.useCallback(() => {
    if (!state.startDate || !state.endDate) return false;
    
    const start = new Date(state.startDate.split('-').reverse().join('-'));
    const end = new Date(state.endDate.split('-').reverse().join('-'));
    
    return start < end;
  }, [state.startDate, state.endDate]);

  return {
    state,
    openWindow,
    closeWindow,
    updateStartDate,
    updateEndDate,
    setProcessing,
    processCarryForward,
    validateDateRange,
    isValidRange: validateDateRange()
  };
};

// Main Component
const CarryForwardBalances: React.FC<CarryForwardProps> = ({
  isOpen: controlledIsOpen,
  onClose,
  onProcess,
  initialStartDate = '01-Apr-2024',
  initialEndDate = '31-Mar-2025'
}) => {
  const {
    state,
    openWindow,
    closeWindow,
    updateStartDate,
    updateEndDate,
    processCarryForward,
    isValidRange
  } = useCarryForwardBalances(initialStartDate, initialEndDate);

  // Use controlled or internal state
  const isWindowOpen = controlledIsOpen !== undefined ? controlledIsOpen : state.isWindowOpen;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      closeWindow();
    }
  };

  const handleProcess = () => {
    processCarryForward(onProcess);
  };

  if (!isWindowOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Window */}
      <div className="bg-gray-200 border-2 border-gray-400 shadow-2xl w-full max-w-lg">
        {/* Title Bar */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-3 py-2 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Folder className="w-4 h-4 text-white" />
            <h1 className="text-white font-bold text-sm tracking-wide">CARRY FORWARD BALANCES</h1>
          </div>
          <button
            onClick={handleClose}
            className="bg-red-600 hover:bg-red-700 text-white p-1 rounded transition-colors border border-red-800"
            aria-label="Close window"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 bg-gray-200 min-h-[300px]">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-purple-800 font-bold text-lg tracking-wide mb-4">
              Carry Forward Balances
            </h2>
            <div className="w-full h-px bg-gray-400 mb-2"></div>
            <div className="w-full h-px bg-white"></div>
          </div>

          {/* Date Fields */}
          <div className="space-y-6">
            {/* Start Date */}
            <div className="flex items-center gap-4">
              <label className="text-purple-800 font-semibold text-sm w-20">
                Start Date
              </label>
              <input
                type="text"
                value={state.startDate}
                onChange={(e) => updateStartDate(e.target.value)}
                className="px-3 py-2 border-2 border-gray-600 bg-white text-blue-700 font-semibold focus:outline-none focus:border-blue-500 transition-colors w-36"
                placeholder="DD-MMM-YYYY"
                disabled={state.isProcessing}
              />
            </div>

            {/* End Date */}
            <div className="flex items-center gap-4">
              <label className="text-purple-800 font-semibold text-sm w-20">
                End Date
              </label>
              <input
                type="text"
                value={state.endDate}
                onChange={(e) => updateEndDate(e.target.value)}
                className="px-3 py-2 border-2 border-gray-600 bg-white text-blue-700 font-semibold focus:outline-none focus:border-blue-500 transition-colors w-36"
                placeholder="DD-MMM-YYYY"
                disabled={state.isProcessing}
              />
            </div>
          </div>

          {/* Process Button */}
          <div className="mt-12 flex justify-center">
            <button
              onClick={handleProcess}
              disabled={!isValidRange || state.isProcessing}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm border-2 border-blue-800 shadow-lg focus:outline-none focus:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {state.isProcessing ? 'Processing...' : 'Process Carry Forward'}
            </button>
          </div>

          {/* Status/Validation Message */}
          {!isValidRange && state.startDate && state.endDate && (
            <div className="mt-4 text-center">
              <p className="text-red-600 text-xs font-medium">
                Please ensure start date is before end date
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Demo Component
const FinancialYearClosing = () => {
  const [showWindow, setShowWindow] = React.useState(true);

  const handleProcess = async (dateRange: DateRange) => {
    console.log('Processing carry forward for:', dateRange);
    alert(`Carry Forward processed for ${dateRange.startDate} to ${dateRange.endDate}`);
    setShowWindow(false);
  };

  const handleClose = () => {
    console.log('Window closed');
    setShowWindow(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-gray-200 flex items-center justify-center p-4">
      {!showWindow && (
        <button
          onClick={() => setShowWindow(true)}
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700 transition-colors shadow-lg"
        >
          Open Carry Forward Balances
        </button>
      )}

      <CarryForwardBalances
        isOpen={showWindow}
        onProcess={handleProcess}
        onClose={handleClose}
        initialStartDate="01-Apr-2024"
        initialEndDate="31-Mar-2025"
      />
    </div>
  );
};

export default FinancialYearClosing;
