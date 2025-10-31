import React from 'react';
import { X, Calendar, Lock } from 'lucide-react';

// Types
interface FinancialYearDialogState {
  isOpen: boolean;
  code: string;
  isLoading: boolean;
}

interface FinancialYearDialogProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSubmit?: (code: string) => void;
  onCancel?: () => void;
}

// Custom Hook
const useFinancialYearDialog = (initialOpen: boolean = false) => {
  const [state, setState] = React.useState<FinancialYearDialogState>({
    isOpen: initialOpen,
    code: '',
    isLoading: false
  });

  const openDialog = React.useCallback(() => {
    setState(prev => ({ ...prev, isOpen: true, code: '' }));
  }, []);

  const closeDialog = React.useCallback(() => {
    setState(prev => ({ ...prev, isOpen: false, code: '', isLoading: false }));
  }, []);

  const updateCode = React.useCallback((code: string) => {
    setState(prev => ({ ...prev, code }));
  }, []);

  const setLoading = React.useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, isLoading: loading }));
  }, []);

  const handleSubmit = React.useCallback(async (onSubmit?: (code: string) => void) => {
    if (!state.code.trim()) return;

    setState(prev => ({ ...prev, isLoading: true }));

    try {
      if (onSubmit) {
        await onSubmit(state.code);
      }
      console.log('Financial Year Code submitted:', state.code);
      closeDialog();
    } catch (error) {
      console.error('Error submitting code:', error);
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [state.code, closeDialog]);

  const handleCancel = React.useCallback((onCancel?: () => void) => {
    if (onCancel) {
      onCancel();
    }
    closeDialog();
  }, [closeDialog]);

  // Handle Escape key
  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && state.isOpen) {
        closeDialog();
      }
    };

    if (state.isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [state.isOpen, closeDialog]);

  return {
    state,
    openDialog,
    closeDialog,
    updateCode,
    setLoading,
    handleSubmit,
    handleCancel
  };
};

// Main Dialog Component
const FinancialYearDialog: React.FC<FinancialYearDialogProps> = ({
  isOpen: controlledIsOpen,
  onClose,
  onSubmit,
  onCancel
}) => {
  const {
    state,
    closeDialog,
    updateCode,
    handleSubmit,
    handleCancel
  } = useFinancialYearDialog();

  // Use controlled or internal state
  const isDialogOpen = controlledIsOpen !== undefined ? controlledIsOpen : state.isOpen;
  const currentCode = state.code;

  const handleOkClick = () => {
    handleSubmit(onSubmit);
  };

  const handleCancelClick = () => {
    handleCancel(onCancel);
  };

  const handleCloseClick = () => {
    if (onClose) {
      onClose();
    } else {
      closeDialog();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleOkClick();
    }
  };

  if (!isDialogOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />

      {/* Dialog */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-300 shadow-2xl rounded-lg w-full max-w-md overflow-hidden">
          {/* Title Bar - Modern design matching screenshot */}
          <div className="bg-gradient-to-r from-slate-100 to-slate-200 px-4 py-3 flex justify-between items-center border-b border-slate-300">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-600" />
              <h2 className="text-slate-800 font-bold text-sm tracking-wide uppercase">
                FINANCIAL YEAR
              </h2>
            </div>
            <button
              onClick={handleCloseClick}
              className="text-slate-600 hover:text-slate-800 hover:bg-slate-300 p-1.5 rounded transition-all duration-200"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 bg-gradient-to-b from-slate-50 to-white">
            <div className="mb-8">
              <label className="flex items-center gap-2 text-slate-700 text-sm font-semibold mb-6 tracking-wide uppercase">
                <Lock className="w-4 h-4" />
                ENTER CODE TO OPEN
              </label>

              <div className="relative">
                <input
                  type="text"
                  value={currentCode}
                  onChange={(e) => updateCode(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm shadow-sm"
                  placeholder="Enter financial year code"
                  autoFocus
                  disabled={state.isLoading}
                />
              </div>
            </div>

            {/* Buttons - Matching screenshot layout */}
            <div className="flex justify-end gap-3">
              <button
                onClick={handleOkClick}
                disabled={!currentCode.trim() || state.isLoading}
                className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold text-sm rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed min-w-[80px] flex items-center justify-center"
              >
                {state.isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  'OK'
                )}
              </button>

              <button
                onClick={handleCancelClick}
                disabled={state.isLoading}
                className="px-6 py-2.5 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold text-sm rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed min-w-[80px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Main Component - Transfer Entries For Closing
const TransferEntriesForClosing = () => {
  const [showDialog, setShowDialog] = React.useState(true);

  const handleSubmit = async (code: string) => {
    try {
      console.log('Processing financial year code:', code);

      // Simulate API call for transfer entries
      await new Promise(resolve => setTimeout(resolve, 1500));

      alert(`Transfer entries initiated for Financial Year: ${code}`);
      setShowDialog(false);
    } catch (error) {
      console.error('Error processing transfer:', error);
      alert('Failed to process transfer entries. Please try again.');
    }
  };

  const handleCancel = () => {
    console.log('Transfer entries cancelled');
    setShowDialog(false);
  };

  const handleClose = () => {
    console.log('Dialog closed');
    setShowDialog(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 flex items-center justify-center p-4">
      {!showDialog && (
        <div className="text-center">
          <div className="bg-white rounded-lg shadow-xl border border-slate-300 p-8 max-w-md">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4">
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">
              Transfer Entries for Closing
            </h2>
            <p className="text-slate-600 mb-6">
              Process year-end transfer entries for financial year closing
            </p>
            <button
              onClick={() => setShowDialog(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
            >
              Open Financial Year Dialog
            </button>
          </div>
        </div>
      )}

      <FinancialYearDialog
        isOpen={showDialog}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        onClose={handleClose}
      />
    </div>
  );
};

export default TransferEntriesForClosing;