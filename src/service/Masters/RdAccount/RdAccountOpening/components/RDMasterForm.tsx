import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { RDMasterHookReturn } from '../interfaces/interface';

interface RDMasterFormProps extends RDMasterHookReturn {}

const RDMasterForm: React.FC<RDMasterFormProps> = ({
  data,
  updateMemberNo,
  updateAccountNo,
  updatePrefix,
  updateFirstName,
  updateMiddleName,
  updateLastName,
  updateRdHeadName,
  updateDepositDate,
  updateOpeningBalance,
  updateDepositUnit,
  updateDepositPeriod,
  updateRate,
  updateAmount,
  updateMaturityDate,
  updateMaturityAmount,
  updateRecoveryThroughDemand,
  updateSpecialInstructions,
  addNominee,
  removeNominee,
  updateNominee,
  save,
  reset
}) => {
  return (
    <div className="w-full max-w-6xl mx-auto bg-gray-200 border-2 border-gray-400 shadow-lg">
      {/* Header */}
      <div className="bg-gradient-to-b from-blue-300 to-blue-500 px-4 py-3 border-b-2 border-gray-400">
        <h1 className="text-black font-bold text-lg">RD MASTER</h1>
      </div>

      {/* Main Content */}
      <div className="p-4 space-y-4 bg-gray-200">
        {/* Member Details Section */}
        <div className="border-2 border-gray-400 bg-gray-100 p-4">
          {/* Member No and Account No Row */}
          <div className="flex items-center space-x-6 mb-4">
            <div className="flex items-center space-x-2">
              <label className="text-gray-800 font-medium text-sm w-20">Member No.</label>
              <input
                type="text"
                value={data.memberNo}
                onChange={(e) => updateMemberNo(e.target.value)}
                className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 focus:outline-none"
              />
              <button className="px-2 py-1 bg-gray-300 border border-gray-400 text-xs hover:bg-gray-400">
                ...
              </button>
            </div>
            
            <div className="flex items-center space-x-2">
              <label className="text-gray-800 font-medium text-sm">Account No.</label>
              <div className="relative">
                <input
                  type="text"
                  value={data.accountNo}
                  onChange={(e) => updateAccountNo(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-48 pr-8 focus:outline-none"
                />
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
              </div>
            </div>
          </div>

          {/* Name Fields Row */}
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2">
              <label className="text-gray-800 font-medium text-sm w-12">Prefix</label>
              <div className="relative">
                <input
                  type="text"
                  value={data.prefix}
                  onChange={(e) => updatePrefix(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-16 pr-6 focus:outline-none"
                />
                <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-600" />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-gray-800 font-medium text-sm">First</label>
              <input
                type="text"
                value={data.firstName}
                onChange={(e) => updateFirstName(e.target.value)}
                className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-48 focus:outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-gray-800 font-medium text-sm">Middle</label>
              <input
                type="text"
                value={data.middleName}
                onChange={(e) => updateMiddleName(e.target.value)}
                className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-48 focus:outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-gray-800 font-medium text-sm">Last</label>
              <input
                type="text"
                value={data.lastName}
                onChange={(e) => updateLastName(e.target.value)}
                className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-48 focus:outline-none"
              />
            </div>
          </div>

          {/* RD Head Name */}
          <div className="flex items-center space-x-2 mb-4">
            <label className="text-gray-800 font-medium text-sm w-24">RD Head Name</label>
            <div className="relative flex-1 max-w-2xl">
              <input
                type="text"
                value={data.rdHeadName}
                onChange={(e) => updateRdHeadName(e.target.value)}
                className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-full pr-8 focus:outline-none"
              />
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
            </div>
          </div>
        </div>

        {/* RD Details Section */}
        <div className="border-2 border-gray-400 bg-gray-100 p-4">
          <h3 className="text-purple-700 font-medium text-sm mb-4">RD Details</h3>
          
          <div className="grid grid-cols-2 gap-x-12 gap-y-4">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <label className="text-gray-800 font-medium text-sm w-24">Deposit Date</label>
                <div className="relative">
                  <input
                    type="text"
                    value={data.depositDate}
                    onChange={(e) => updateDepositDate(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 pr-6 focus:outline-none"
                  />
                  <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-600" />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-gray-800 font-medium text-sm w-24">Deposit Unit</label>
                <div className="relative">
                  <select
                    value={data.depositUnit}
                    onChange={(e) => updateDepositUnit(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-blue-600 text-sm w-32 focus:outline-none appearance-none"
                  >
                    <option value="Months">Months</option>
                    <option value="Years">Years</option>
                    <option value="Days">Days</option>
                  </select>
                  <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-600" />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-gray-800 font-medium text-sm w-24">Rate</label>
                <input
                  type="text"
                  value={data.rate}
                  onChange={(e) => updateRate(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-gray-800 font-medium text-sm w-24">Maturity Date</label>
                <div className="relative">
                  <input
                    type="text"
                    value={data.maturityDate}
                    onChange={(e) => updateMaturityDate(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 pr-6 focus:outline-none"
                  />
                  <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-600" />
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <label className="text-gray-800 font-medium text-sm w-28">Opening Balance</label>
                <input
                  type="text"
                  value={data.openingBalance}
                  onChange={(e) => updateOpeningBalance(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-gray-800 font-medium text-sm w-28">Deposit Period</label>
                <input
                  type="text"
                  value={data.depositPeriod}
                  onChange={(e) => updateDepositPeriod(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-gray-800 font-medium text-sm w-28">Amount</label>
                <input
                  type="text"
                  value={data.amount}
                  onChange={(e) => updateAmount(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-gray-800 font-medium text-sm w-28">Maturity Amount</label>
                <input
                  type="text"
                  value={data.maturityAmount}
                  onChange={(e) => updateMaturityAmount(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-32 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Nominee Details Section */}
        <div className="border-2 border-gray-400 bg-gray-100 p-4">
          <h3 className="text-purple-700 font-medium text-sm mb-4">Nominee Details</h3>
          
          {/* Nominee Table */}
          <div className="border-2 border-gray-400 bg-white relative" style={{ height: '120px' }}>
            {/* Table Header */}
            <div className="grid grid-cols-4 bg-gray-200 border-b-2 border-gray-400 p-2 text-sm font-medium">
              <div>Name</div>
              <div>Address</div>
              <div>Age</div>
              <div>Relation</div>
            </div>
            
            {/* Table Content Area */}
            <div className="p-2 h-20 bg-green-50 overflow-auto">
              {data.nominees.map((nominee) => (
                <div key={nominee.id} className="grid grid-cols-4 gap-2 mb-2">
                  <input
                    type="text"
                    value={nominee.name}
                    onChange={(e) => updateNominee(nominee.id, 'name', e.target.value)}
                    className="px-1 py-0.5 border border-gray-300 text-xs focus:outline-none"
                  />
                  <input
                    type="text"
                    value={nominee.address}
                    onChange={(e) => updateNominee(nominee.id, 'address', e.target.value)}
                    className="px-1 py-0.5 border border-gray-300 text-xs focus:outline-none"
                  />
                  <input
                    type="text"
                    value={nominee.age}
                    onChange={(e) => updateNominee(nominee.id, 'age', e.target.value)}
                    className="px-1 py-0.5 border border-gray-300 text-xs focus:outline-none"
                  />
                  <input
                    type="text"
                    value={nominee.relation}
                    onChange={(e) => updateNominee(nominee.id, 'relation', e.target.value)}
                    className="px-1 py-0.5 border border-gray-300 text-xs focus:outline-none"
                  />
                </div>
              ))}
            </div>

            {/* Scrollbar */}
            <div className="absolute right-0 top-0 bottom-0 w-4 bg-gray-300 border-l-2 border-gray-400 flex flex-col">
              <div className="h-4 bg-gray-400 border-b border-gray-500 flex items-center justify-center">
                <div className="w-0 h-0 border-l border-r border-b-2 border-transparent border-b-gray-600 text-xs"></div>
              </div>
              <div className="flex-1 bg-gray-200"></div>
              <div className="h-4 bg-gray-400 border-t border-gray-500 flex items-center justify-center">
                <div className="w-0 h-0 border-l border-r border-t-2 border-transparent border-t-gray-600 text-xs"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recovery and Special Instructions */}
        <div className="grid grid-cols-2 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <input
                type="checkbox"
                checked={data.recoveryThroughDemand}
                onChange={(e) => updateRecoveryThroughDemand(e.target.checked)}
                className="w-4 h-4"
              />
              <label className="text-gray-800 font-medium text-sm">Recovery Through Demand</label>
            </div>
          </div>
          
          <div>
            <label className="text-gray-800 font-medium text-sm block mb-2">Special Instructions</label>
            <textarea
              value={data.specialInstructions}
              onChange={(e) => updateSpecialInstructions(e.target.value)}
              className="w-full h-20 px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm resize-none focus:outline-none"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4 mt-6">
          <button
            onClick={addNominee}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm border border-blue-600 shadow-sm"
          >
            Add Nominee
          </button>
          <button
            onClick={save}
            className="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm border border-gray-500 shadow-sm"
          >
            Save
          </button>
          <button
            onClick={reset}
            className="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm border border-gray-500 shadow-sm"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default RDMasterForm;
