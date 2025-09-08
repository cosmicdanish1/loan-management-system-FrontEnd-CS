import React from 'react';
import { ChevronDown, Search } from 'lucide-react';
import usePassingLedger from '../hooks/usePassingLedger';
import { PassingLedgerData, LedgerRecord } from '../interfaces';

// Main Component
const UpdationLedgerPosting: React.FC = () => {
  const { state, actions, options } = usePassingLedger();

  const handleSelectOption = (field: keyof PassingLedgerData, value: string) => {
    actions.updateField(field, value);
    actions.closeAllDropdowns();
  };

  const handleInputChange = (field: keyof PassingLedgerData) => 
    (e: React.ChangeEvent<HTMLInputElement>) => {
      actions.updateField(field, e.target.value);
    };

  const handleRecordChange = (id: string, field: keyof LedgerRecord) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      actions.updateRecord(id, field, e.target.value);
    };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-200 via-slate-100 to-blue-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Window */}
        <div className="bg-gradient-to-b from-slate-300 to-slate-400 rounded-lg shadow-2xl border-2 border-slate-600">
          
          {/* Content Area */}
          <div className="p-6">
            {/* Top Row - Month, Year, Passing Label */}
            <div className="grid grid-cols-12 gap-4 mb-6">
              {/* Month */}
              <div className="col-span-2 flex items-center space-x-2">
                <label className="text-slate-700 font-medium whitespace-nowrap">
                  Month
                </label>
                <div className="dropdown-container relative flex-1">
                  <button
                    type="button"
                    onClick={() => actions.toggleDropdown('month')}
                    className="w-full px-2 py-1 bg-blue-600 text-white border border-blue-700 rounded-sm focus:outline-none flex items-center justify-between hover:bg-blue-700 text-sm font-bold"
                  >
                    <span>{state.formData.month}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>

                  {state.dropdowns.month && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-400 rounded-sm shadow-lg z-10 max-h-48 overflow-y-auto">
                      {options.months.map((month) => (
                        <button
                          key={month}
                          type="button"
                          onClick={() => handleSelectOption('month', month)}
                          className="w-full px-2 py-1 text-left hover:bg-blue-100 focus:bg-blue-100 focus:outline-none border-b border-slate-200 last:border-b-0 text-slate-700 text-sm font-bold"
                        >
                          {month}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Year */}
              <div className="col-span-2 flex items-center space-x-2">
                <label className="text-slate-700 font-medium whitespace-nowrap">
                  Year
                </label>
                <div className="dropdown-container relative flex-1">
                  <button
                    type="button"
                    onClick={() => actions.toggleDropdown('year')}
                    className="w-full px-2 py-1 bg-white border border-slate-500 rounded-sm focus:outline-none flex items-center justify-between hover:bg-slate-50 text-sm"
                  >
                    <span>{state.formData.year}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>

                  {state.dropdowns.year && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-400 rounded-sm shadow-lg z-10 max-h-48 overflow-y-auto">
                      {options.years.map((year) => (
                        <button
                          key={year}
                          type="button"
                          onClick={() => handleSelectOption('year', year)}
                          className="w-full px-2 py-1 text-left hover:bg-blue-100 focus:bg-blue-100 focus:outline-none border-b border-slate-200 last:border-b-0 text-slate-700 text-sm"
                        >
                          {year}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Spacer */}
              <div className="col-span-4"></div>

              {/* Passing (Ledger Posting) Label */}
              <div className="col-span-4">
                <div className="bg-slate-200 border-2 border-slate-500 rounded-sm p-2 text-center">
                  <span className="text-slate-700 font-bold">Passing (Ledger Posting)</span>
                </div>
              </div>
            </div>

            {/* Branch Row */}
            <div className="grid grid-cols-12 gap-4 mb-6">
              <div className="col-span-3 flex items-center space-x-2">
                <label className="text-slate-700 font-medium whitespace-nowrap">
                  Branch
                </label>
                <div className="dropdown-container relative flex-1">
                  <button
                    type="button"
                    onClick={() => actions.toggleDropdown('branch')}
                    className="w-full px-3 py-2 bg-white border border-slate-500 rounded-sm focus:outline-none flex items-center justify-between hover:bg-slate-50"
                  >
                    <span className="text-slate-700">
                      {state.formData.branch || 'Select Branch...'}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {state.dropdowns.branch && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-400 rounded-sm shadow-lg z-10 max-h-48 overflow-y-auto">
                      {options.branches.map((branch) => (
                        <button
                          key={branch}
                          type="button"
                          onClick={() => handleSelectOption('branch', branch)}
                          className="w-full px-3 py-2 text-left hover:bg-blue-100 focus:bg-blue-100 focus:outline-none border-b border-slate-200 last:border-b-0 text-slate-700"
                        >
                          {branch}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* From Member and To Member */}
            <div className="grid grid-cols-12 gap-4 mb-6">
              <div className="col-span-3 flex items-center space-x-2">
                <label className="text-slate-700 font-medium whitespace-nowrap">
                  From Member
                </label>
                <input
                  type="text"
                  value={state.formData.fromMember}
                  onChange={handleInputChange('fromMember')}
                  className="flex-1 px-2 py-1 bg-white border border-slate-500 rounded-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="col-span-3 flex items-center space-x-2">
                <label className="text-slate-700 font-medium whitespace-nowrap">
                  To Member
                </label>
                <input
                  type="text"
                  value={state.formData.toMember}
                  onChange={handleInputChange('toMember')}
                  className="flex-1 px-2 py-1 bg-white border border-slate-500 rounded-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Mode of Receipt and Total Office Amount */}
            <div className="grid grid-cols-12 gap-4 mb-6">
              <div className="col-span-6">
                <div className="border border-slate-500 rounded-sm p-3 bg-slate-100">
                  <div className="flex items-center space-x-6">
                    <span className="text-slate-700 font-medium">Mode of Receipt</span>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center space-x-1">
                        <input
                          type="radio"
                          name="modeOfReceipt"
                          checked={state.formData.modeOfReceipt === 'CASH'}
                          onChange={() => actions.setModeOfReceipt('CASH')}
                          className="w-4 h-4"
                        />
                        <span className="text-slate-700">CASH</span>
                      </label>
                      <label className="flex items-center space-x-1">
                        <input
                          type="radio"
                          name="modeOfReceipt"
                          checked={state.formData.modeOfReceipt === 'BANK'}
                          onChange={() => actions.setModeOfReceipt('BANK')}
                          className="w-4 h-4"
                        />
                        <span className="text-slate-700">BANK</span>
                      </label>
                      <label className="flex items-center space-x-1">
                        <input
                          type="radio"
                          name="modeOfReceipt"
                          checked={state.formData.modeOfReceipt === 'OTHER'}
                          onChange={() => actions.setModeOfReceipt('OTHER')}
                          className="w-4 h-4"
                        />
                        <span className="text-slate-700">OTHER</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-span-3 flex items-center space-x-2">
                <label className="text-slate-700 font-medium whitespace-nowrap">
                  Total Office Amount
                </label>
                <input
                  type="text"
                  value={state.formData.totalOfficeAmount}
                  onChange={handleInputChange('totalOfficeAmount')}
                  className="flex-1 px-2 py-1 bg-white border border-slate-500 rounded-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Other Section with Head */}
            <div className="border border-slate-500 rounded-sm p-4 mb-6 bg-slate-100">
              <div className="mb-2">
                <span className="text-slate-700 font-medium">Other</span>
              </div>
              <div className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-1">
                  <label className="text-slate-700 font-medium">Head</label>
                </div>
                <div className="col-span-10 dropdown-container relative">
                  <button
                    type="button"
                    onClick={() => actions.toggleDropdown('head')}
                    className="w-full px-3 py-2 bg-white border border-slate-500 rounded-sm focus:outline-none flex items-center justify-between hover:bg-slate-50"
                  >
                    <span className="text-slate-700">
                      {state.formData.head || 'Select Head...'}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {state.dropdowns.head && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-400 rounded-sm shadow-lg z-10 max-h-48 overflow-y-auto">
                      {options.heads.map((head) => (
                        <button
                          key={head}
                          type="button"
                          onClick={() => handleSelectOption('head', head)}
                          className="w-full px-3 py-2 text-left hover:bg-blue-100 focus:bg-blue-100 focus:outline-none border-b border-slate-200 last:border-b-0 text-slate-700"
                        >
                          {head}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="col-span-1 text-blue-600 font-bold text-xl">*</div>
              </div>
            </div>

            {/* Find Member Button and Table */}
            <div className="flex items-center mb-4">
              <button
                onClick={actions.findMember}
                className="flex items-center space-x-2 px-4 py-2 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-slate-800"
              >
                <Search className="w-4 h-4" />
                <span>Find Member</span>
              </button>
            </div>

            {/* Records Table */}
            <div className="border-2 border-slate-500 rounded-sm overflow-hidden mb-6">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-200 border-b border-slate-500">
                    <th className="px-3 py-2 text-left border-r border-slate-500 text-slate-700 font-bold text-red-800">
                      HEAD NAME
                    </th>
                    <th className="px-3 py-2 text-left border-r border-slate-500 text-slate-700 font-bold text-red-800">
                      BALANCE
                    </th>
                    <th className="px-3 py-2 text-left border-r border-slate-500 text-slate-700 font-bold text-red-800">
                      DEMAND SEND
                    </th>
                    <th className="px-3 py-2 text-left border-r border-slate-500 text-slate-700 font-bold text-red-800">
                      DEMAND RECEIVED
                    </th>
                    <th className="px-3 py-2 text-left text-slate-700 font-bold text-red-800">
                      SHORT RECOVERY
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {state.records.map((record, index) => (
                    <tr 
                      key={record.id}
                      className={`border-b border-slate-400 hover:bg-slate-100 ${
                        state.selectedRecords.has(record.id) ? 'bg-blue-100' : 
                        index % 2 === 0 ? 'bg-slate-50' : 'bg-white'
                      }`}
                      onClick={() => actions.selectRecord(record.id)}
                    >
                      <td className="px-3 py-2 border-r border-slate-400 text-slate-700">
                        {record.headName}
                      </td>
                      <td className="px-3 py-2 border-r border-slate-400 text-slate-700 text-right">
                        {record.balance}
                      </td>
                      <td className="px-3 py-2 border-r border-slate-400 text-slate-700 text-right">
                        {record.demandSend}
                      </td>
                      <td className="px-3 py-2 border-r border-slate-400 text-slate-700 text-right">
                        {record.demandReceived}
                      </td>
                      <td className="px-3 py-2 text-slate-700 text-right">
                        {record.shortRecovery}
                      </td>
                    </tr>
                  ))}

                  {/* Empty rows */}
                  {Array.from({ length: Math.max(0, 5 - state.records.length) }).map((_, index) => (
                    <tr key={`empty-${index}`} className={`border-b border-slate-400 ${
                      index % 2 === state.records.length % 2 ? 'bg-slate-50' : 'bg-white'
                    }`}>
                      <td className="px-3 py-2 border-r border-slate-400">&nbsp;</td>
                      <td className="px-3 py-2 border-r border-slate-400">&nbsp;</td>
                      <td className="px-3 py-2 border-r border-slate-400">&nbsp;</td>
                      <td className="px-3 py-2 border-r border-slate-400">&nbsp;</td>
                      <td className="px-3 py-2">&nbsp;</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4">
              <button
                onClick={actions.resetForm}
                className="px-6 py-2 bg-slate-500 text-white rounded-sm hover:bg-slate-600 transition-colors"
              >
                Reset
              </button>
              <button
                onClick={actions.processPosting}
                className="px-6 py-2 bg-blue-600 text-white rounded-sm hover:bg-blue-700 transition-colors"
                disabled={!state.formData.head}
              >
                Process Posting
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdationLedgerPosting;