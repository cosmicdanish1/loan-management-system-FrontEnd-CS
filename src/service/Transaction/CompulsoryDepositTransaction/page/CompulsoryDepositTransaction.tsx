import React from 'react';
import { ChevronDown, X } from 'lucide-react';
import useCompulsoryDeposit from '../hooks/useCompulsoryDeposit';
import { IncomeHead } from '../interfaces';

// Main Component
const CompulsoryDepositTransaction: React.FC = () => {
  const { state, actions, incomeHeads } = useCompulsoryDeposit();

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numbers and decimal point
    if (/^\d*\.?\d*$/.test(value)) {
      actions.setAmount(value);
    }
  };

  const handleIncomeHeadSelect = (head: IncomeHead) => {
    actions.setSelectedIncomeHead(head);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-green-50 to-purple-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Main Window */}
        <div className="bg-gradient-to-b from-slate-300 to-slate-400 rounded-lg shadow-2xl border-2 border-slate-500">
          {/* Title Bar */}
          <div className="bg-gradient-to-b from-slate-400 to-slate-500 px-4 py-2 rounded-t-lg border-b border-slate-600">
            <div className="flex justify-between items-center">
              <h1 className="text-slate-800 font-semibold text-lg">
                Compulsory Deposit Transaction
              </h1>
              <div className="flex items-center space-x-1">
                <button className="w-4 h-4 bg-red-500 rounded-sm hover:bg-red-600 transition-colors">
                  <X className="w-3 h-3 text-white mx-auto" />
                </button>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6">
            <div className="grid grid-cols-12 gap-4">
              {/* Amount Field */}
              <div className="col-span-4">
                <label className="block text-slate-700 font-medium mb-2">
                  Amount
                </label>
                <input
                  type="text"
                  value={state.amount}
                  onChange={handleAmountChange}
                  className="w-full px-3 py-2 bg-white border-2 border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none font-mono"
                  placeholder="0.00"
                />
              </div>

              {/* Income Head Field */}
              <div className="col-span-8 relative">
                <label className="block text-slate-700 font-medium mb-2">
                  Income Head:
                </label>
                <div className="dropdown-container relative">
                  <button
                    type="button"
                    onClick={actions.toggleDropdown}
                    className="w-full px-3 py-2 bg-white border-2 border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none text-left flex items-center justify-between hover:bg-slate-50"
                  >
                    <span className="text-slate-700">
                      {state.selectedIncomeHead 
                        ? `${state.selectedIncomeHead.code} - ${state.selectedIncomeHead.label}`
                        : 'Select Income Head'
                      }
                    </span>
                    <ChevronDown 
                      className={`w-4 h-4 text-slate-600 transition-transform ${
                        state.isDropdownOpen ? 'rotate-180' : ''
                      }`} 
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {state.isDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-slate-200 border-2 border-slate-400 rounded-sm shadow-lg z-10 max-h-48 overflow-y-auto">
                      {incomeHeads.map((head) => (
                        <button
                          key={head.code}
                          type="button"
                          onClick={() => handleIncomeHeadSelect(head)}
                          className="w-full px-3 py-2 text-left hover:bg-slate-300 focus:bg-slate-300 focus:outline-none border-b border-slate-300 last:border-b-0"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-slate-700 font-medium">
                              {head.code}
                            </span>
                            <span className="text-slate-600">-</span>
                            <span className="text-slate-700">
                              {head.label}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex justify-end space-x-4">
              <button
                onClick={actions.resetForm}
                className="px-6 py-2 bg-slate-500 text-white rounded-sm hover:bg-slate-600 transition-colors"
              >
                Reset
              </button>
              <button
                className="px-6 py-2 bg-blue-600 text-white rounded-sm hover:bg-blue-700 transition-colors"
                disabled={!state.amount || !state.selectedIncomeHead}
              >
                Submit
              </button>
            </div>

            {/* Selected Values Display */}
            {(state.amount || state.selectedIncomeHead) && (
              <div className="mt-6 p-4 bg-slate-100 rounded-sm border border-slate-300">
                <h3 className="text-slate-700 font-medium mb-2">Current Selection:</h3>
                <div className="space-y-1 text-sm">
                  {state.amount && (
                    <div>
                      <span className="font-medium">Amount:</span> ₹{state.amount}
                    </div>
                  )}
                  {state.selectedIncomeHead && (
                    <div>
                      <span className="font-medium">Income Head:</span>{' '}
                      {state.selectedIncomeHead.code} - {state.selectedIncomeHead.label}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Navigation Arrows */}
          <div className="flex justify-between items-center p-4 bg-gradient-to-b from-slate-300 to-slate-400 rounded-b-lg border-t border-slate-500">
            <button className="w-8 h-8 bg-slate-500 rounded-sm hover:bg-slate-600 transition-colors flex items-center justify-center">
              <span className="text-white font-bold">&lt;</span>
            </button>
            <button className="w-8 h-8 bg-slate-500 rounded-sm hover:bg-slate-600 transition-colors flex items-center justify-center">
              <span className="text-white font-bold">&gt;</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompulsoryDepositTransaction;