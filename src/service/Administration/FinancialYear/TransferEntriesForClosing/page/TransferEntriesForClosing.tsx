import React from 'react';
import { X, Calendar, Lock } from 'lucide-react';

// Main Component - Transfer Entries For Closing
const TransferEntriesForClosing = () => {
  const [code, setCode] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async () => {
    if (!code.trim()) return;

    setIsLoading(true);
    try {
      console.log('Processing financial year code:', code);

      // Simulate API call for transfer entries
      await new Promise(resolve => setTimeout(resolve, 1500));

      alert(`Transfer entries initiated for Financial Year: ${code}`);
      setCode('');
    } catch (error) {
      console.error('Error processing transfer:', error);
      alert('Failed to process transfer entries. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Custom Title Bar */}
      <div 
        className="bg-slate-50 px-3 py-2 flex justify-between items-center border-b border-slate-200 shadow-sm"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-600" />
          <h2 className="text-slate-800 font-bold text-sm">
            Financial Year
          </h2>
        </div>
        <button
          onClick={handleClose}
          className="text-slate-600 hover:text-white hover:bg-red-500 p-1 rounded transition-colors"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-3 bg-white">
        <div className="mb-3">
          <label className="flex items-center gap-2 text-slate-700 text-sm font-semibold mb-2">
            <Lock className="w-4 h-4" />
            Enter Code to Open
          </label>

          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleInputKeyDown}
            className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            placeholder="Enter financial year code"
            autoFocus
            disabled={isLoading}
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-2">
          <button
            onClick={handleSubmit}
            disabled={!code.trim() || isLoading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold text-sm rounded shadow transition-colors disabled:cursor-not-allowed min-w-[80px] flex items-center justify-center"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'OK'
            )}
          </button>

          <button
            onClick={handleClose}
            disabled={isLoading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-semibold text-sm rounded shadow transition-colors disabled:cursor-not-allowed min-w-[80px]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransferEntriesForClosing;
