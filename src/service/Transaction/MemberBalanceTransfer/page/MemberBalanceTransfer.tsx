import React from 'react';
import { ChevronDown, ChevronRight, MoreHorizontal } from 'lucide-react';
import useUpdateMemberBalance from '../hooks/useUpdateMemberBalance';
import { Wing, MemberBalance } from '../interfaces';

// Main Component
const MemberBalanceTransfer: React.FC = () => {
  const { state, actions, wings } = useUpdateMemberBalance();

  const handleBalanceChange = <K extends keyof MemberBalance>(
    category: K,
    field: keyof MemberBalance[K]
  ) => (e: React.ChangeEvent<HTMLInputElement>) => {
    actions.updateBalance(category, field, e.target.value);
  };

  const handleWingSelect = (wing: Wing) => {
    actions.setSelectedWing(wing);
  };

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Select Wing Section */}
        <div className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex items-center gap-3">
            <label className="text-purple-700 font-medium text-sm whitespace-nowrap">
              Select Wing
            </label>
            <div className="wing-dropdown-container relative flex-1 max-w-md">
              <button
                type="button"
                onClick={actions.toggleWingDropdown}
                className="w-full px-3 py-2 bg-blue-600 text-white border border-blue-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between hover:bg-blue-700 text-sm"
              >
                <span>
                  {state.selectedWing ? state.selectedWing.name : 'Select Wing...'}
                </span>
                <ChevronDown 
                  className={`w-4 h-4 transition-transform ${
                    state.isWingDropdownOpen ? 'rotate-180' : ''
                  }`} 
                />
              </button>

              {/* Wing Dropdown Menu */}
              {state.isWingDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-400 rounded shadow-lg z-10 max-h-48 overflow-y-auto">
                  {wings.map((wing) => (
                    <button
                      key={wing.id}
                      type="button"
                      onClick={() => handleWingSelect(wing)}
                      className="w-full px-3 py-2 text-left hover:bg-blue-100 focus:bg-blue-100 focus:outline-none border-b border-slate-200 last:border-b-0 text-slate-700 text-sm"
                    >
                      {wing.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="mb-3 flex items-center gap-2">
          <button 
            onClick={() => actions.navigateMember('first')}
            className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-700 text-sm shadow-sm"
            title="First"
          >
            &lt;&lt;
          </button>
          <button 
            onClick={() => actions.navigateMember('prev')}
            className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-700 text-sm shadow-sm"
            title="Previous"
          >
            &lt;
          </button>
          <input 
            type="text" 
            value={state.currentMember}
            readOnly
            className="w-16 px-2 py-1 text-center bg-white border border-slate-300 rounded text-sm"
          />
          <button 
            onClick={() => actions.navigateMember('next')}
            className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-700 text-sm shadow-sm"
            title="Next"
          >
            &gt;
          </button>
          <button 
            onClick={() => actions.navigateMember('last')}
            className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-700 text-sm shadow-sm"
            title="Last"
          >
            &gt;&gt;
          </button>
          <button className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-700 shadow-sm">
            <MoreHorizontal className="w-4 h-4" />
          </button>
          <span className="text-slate-600 text-sm">-</span>
        </div>

        {/* Member Section */}
        <div className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex items-center mb-3">
            <span className="text-purple-700 font-medium text-sm mr-3">Member</span>
            <span className="text-blue-600 text-xs">▼</span>
          </div>

          {/* Balance Form */}
          <div className="grid grid-cols-12 gap-3">
            {/* Left Column - Labels */}
            <div className="col-span-3 space-y-10">
              <div className="text-purple-700 font-medium text-xs">SHARES</div>
              <div className="text-purple-700 font-medium text-xs">Monthly Contribution</div>
              <div className="text-purple-700 font-medium text-xs">COMPULSARY DEPOSIT</div>
            </div>

            {/* Middle Column - Opening Balance */}
            <div className="col-span-3">
              <div className="mb-2">
                <label className="block text-purple-700 font-medium mb-2 text-xs">
                  Opening Balance
                </label>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  value={state.memberBalance.shares.openingBalance}
                  onChange={handleBalanceChange('shares', 'openingBalance')}
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
                <input
                  type="text"
                  value={state.memberBalance.monthlyContribution.openingBalance}
                  onChange={handleBalanceChange('monthlyContribution', 'openingBalance')}
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
                <input
                  type="text"
                  value={state.memberBalance.compulsoryDeposit.openingBalance}
                  onChange={handleBalanceChange('compulsoryDeposit', 'openingBalance')}
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
                <input
                  type="text"
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
              </div>
            </div>

            {/* Right Column - Install/Contri Amount */}
            <div className="col-span-3">
              <div className="mb-2">
                <label className="block text-purple-700 font-medium mb-2 text-xs">
                  Install/Contri Amount
                </label>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  value={state.memberBalance.shares.installAmount}
                  onChange={handleBalanceChange('shares', 'installAmount')}
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
                <input
                  type="text"
                  value={state.memberBalance.monthlyContribution.installAmount}
                  onChange={handleBalanceChange('monthlyContribution', 'installAmount')}
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
                <input
                  type="text"
                  value={state.memberBalance.compulsoryDeposit.installAmount}
                  onChange={handleBalanceChange('compulsoryDeposit', 'installAmount')}
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
                <input
                  type="text"
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
              </div>
            </div>

            {/* Suspense Balance Column */}
            <div className="col-span-3">
              <div className="mb-2">
                <label className="block text-purple-700 font-medium mb-2 text-xs">
                  Suspense Balance
                </label>
              </div>
              <div className="space-y-3">
                <div className="h-7"></div>
                <div className="h-7"></div>
                <input
                  type="text"
                  value={state.memberBalance.compulsoryDeposit.suspenseBalance}
                  onChange={handleBalanceChange('compulsoryDeposit', 'suspenseBalance')}
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
                <input
                  type="text"
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3 flex justify-end gap-3">
          <button
            onClick={actions.resetForm}
            className="px-4 py-2 bg-white border border-slate-300 text-slate-600 rounded hover:bg-slate-50 transition-colors text-sm font-medium shadow-sm"
          >
            Reset
          </button>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
            disabled={!state.selectedWing}
          >
            Update
          </button>
        </div>

        {/* Status Bar */}
        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex justify-between items-center">
            <div className="flex gap-3 text-xs text-slate-600">
              <span>Member: {state.currentMember}</span>
              {state.selectedWing && <span>Wing: {state.selectedWing.name}</span>}
            </div>
            <div className="w-4 h-4 bg-slate-400 rounded cursor-pointer hover:bg-slate-500">
              <ChevronRight className="w-3 h-3 text-white mx-auto mt-0.5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberBalanceTransfer;
