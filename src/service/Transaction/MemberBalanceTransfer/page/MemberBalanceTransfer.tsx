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
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-green-50 to-purple-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Main Window */}
        <div className="bg-gradient-to-b from-slate-300 to-slate-400 rounded-lg shadow-2xl border-2 border-slate-500">
          {/* Title Bar */}
          <div className="bg-gradient-to-b from-blue-400 to-blue-500 px-4 py-2 rounded-t-lg border-b border-slate-600">
            <h1 className="text-white font-semibold text-lg">
              Update Member Balance
            </h1>
          </div>

          {/* Content Area */}
          <div className="p-6">
            {/* Select Wing Section */}
            <div className="mb-6">
              <div className="flex items-center space-x-4">
                <label className="text-slate-700 font-medium whitespace-nowrap">
                  Select Wing
                </label>
                <div className="wing-dropdown-container relative flex-1 max-w-md">
                  <button
                    type="button"
                    onClick={actions.toggleWingDropdown}
                    className="w-full px-3 py-2 bg-blue-600 text-white border border-blue-700 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between hover:bg-blue-700"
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
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-400 rounded-sm shadow-lg z-10 max-h-48 overflow-y-auto">
                      {wings.map((wing) => (
                        <button
                          key={wing.id}
                          type="button"
                          onClick={() => handleWingSelect(wing)}
                          className="w-full px-3 py-2 text-left hover:bg-blue-100 focus:bg-blue-100 focus:outline-none border-b border-slate-200 last:border-b-0 text-slate-700"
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
            <div className="mb-6 flex items-center space-x-2">
              <button 
                onClick={() => actions.navigateMember('first')}
                className="px-3 py-1 bg-slate-200 border border-slate-400 rounded-sm hover:bg-slate-300 text-slate-700"
                title="First"
              >
                &lt;&lt;
              </button>
              <button 
                onClick={() => actions.navigateMember('prev')}
                className="px-3 py-1 bg-slate-200 border border-slate-400 rounded-sm hover:bg-slate-300 text-slate-700"
                title="Previous"
              >
                &lt;
              </button>
              <input 
                type="text" 
                value={state.currentMember}
                readOnly
                className="w-16 px-2 py-1 text-center bg-white border border-slate-400 rounded-sm"
              />
              <button 
                onClick={() => actions.navigateMember('next')}
                className="px-3 py-1 bg-slate-200 border border-slate-400 rounded-sm hover:bg-slate-300 text-slate-700"
                title="Next"
              >
                &gt;
              </button>
              <button 
                onClick={() => actions.navigateMember('last')}
                className="px-3 py-1 bg-slate-200 border border-slate-400 rounded-sm hover:bg-slate-300 text-slate-700"
                title="Last"
              >
                &gt;&gt;
              </button>
              <button className="px-3 py-1 bg-slate-200 border border-slate-400 rounded-sm hover:bg-slate-300 text-slate-700">
                <MoreHorizontal className="w-4 h-4" />
              </button>
              <span className="text-slate-600">-</span>
            </div>

            {/* Member Section */}
            <div className="mb-6">
              <div className="flex items-center mb-4">
                <span className="text-slate-700 font-medium mr-4">Member</span>
                <span className="text-blue-600">▼</span>
              </div>

              {/* Balance Form */}
              <div className="grid grid-cols-12 gap-4">
                {/* Left Column - Labels */}
                <div className="col-span-3 space-y-12">
                  <div className="text-slate-700 font-medium text-red-800">SHARES</div>
                  <div className="text-slate-700 font-medium text-red-800">Monthly Contribution</div>
                  <div className="text-slate-700 font-medium text-red-800">COMPULSARY DEPOSIT</div>
                </div>

                {/* Middle Column - Opening Balance */}
                <div className="col-span-3">
                  <div className="mb-2">
                    <label className="block text-slate-700 font-medium mb-2 text-red-800">
                      Opening Balance
                    </label>
                  </div>
                  <div className="space-y-8">
                    <input
                      type="text"
                      value={state.memberBalance.shares.openingBalance}
                      onChange={handleBalanceChange('shares', 'openingBalance')}
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={state.memberBalance.monthlyContribution.openingBalance}
                      onChange={handleBalanceChange('monthlyContribution', 'openingBalance')}
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={state.memberBalance.compulsoryDeposit.openingBalance}
                      onChange={handleBalanceChange('compulsoryDeposit', 'openingBalance')}
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Right Column - Install/Contri Amount */}
                <div className="col-span-3">
                  <div className="mb-2">
                    <label className="block text-slate-700 font-medium mb-2 text-red-800">
                      Install/Contri Amount
                    </label>
                  </div>
                  <div className="space-y-8">
                    <input
                      type="text"
                      value={state.memberBalance.shares.installAmount}
                      onChange={handleBalanceChange('shares', 'installAmount')}
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={state.memberBalance.monthlyContribution.installAmount}
                      onChange={handleBalanceChange('monthlyContribution', 'installAmount')}
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={state.memberBalance.compulsoryDeposit.installAmount}
                      onChange={handleBalanceChange('compulsoryDeposit', 'installAmount')}
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Suspense Balance Column */}
                <div className="col-span-3">
                  <div className="mb-2">
                    <label className="block text-slate-700 font-medium mb-2 text-red-800">
                      Suspense Balance
                    </label>
                  </div>
                  <div className="space-y-8">
                    <div className="h-8"></div>
                    <div className="h-8"></div>
                    <input
                      type="text"
                      value={state.memberBalance.compulsoryDeposit.suspenseBalance}
                      onChange={handleBalanceChange('compulsoryDeposit', 'suspenseBalance')}
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      className="w-full px-2 py-1 bg-white border border-slate-400 rounded-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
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
                disabled={!state.selectedWing}
              >
                Update
              </button>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-b from-slate-300 to-slate-400 px-4 py-2 rounded-b-lg border-t border-slate-500">
            <div className="flex justify-between items-center">
              <div className="flex space-x-4 text-sm text-slate-600">
                <span>Member: {state.currentMember}</span>
                {state.selectedWing && <span>Wing: {state.selectedWing.name}</span>}
              </div>
              <div className="w-4 h-4 bg-slate-500 rounded-sm cursor-pointer hover:bg-slate-600">
                <ChevronRight className="w-3 h-3 text-white mx-auto mt-0.5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberBalanceTransfer;