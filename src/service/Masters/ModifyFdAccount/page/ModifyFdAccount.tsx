import React from 'react';
import { ChevronDown, Calendar } from 'lucide-react';
import { useModifyFD } from '../hooks/useModifyFD';

const ModifyFdAccount: React.FC = () => {
  const {
    data,
    updateSelectFD,
    updatePrefix,
    updateFirstName,
    updateMiddleName,
    updateLastName,
    updateCertificateNo,
    updateDepositDate,
    updateRate,
    updateDepositUnit,
    updateDepositPeriod,
    updateMaturityDate,
    updateModeOfPayment,
    updateFdAmount,
    updateMaturityAmount,
    updateIntAmount,
    updateInterestBalance,
    updateLastIntPaymentDate,
    updateInterestPaid,
    updateStatus,
    addNominee,
    removeNominee,
    updateNominee
  } = useModifyFD();

  return (
    <div className="w-full max-w-7xl mx-auto bg-gray-200 border border-gray-400 shadow-lg">
      {/* Header */}
      <div className="bg-gradient-to-b from-blue-400 to-blue-500 px-4 py-3 border-b border-gray-400">
        <h1 className="text-black font-bold text-lg">Modify Fixed Deposit....</h1>
      </div>

      {/* Main Content */}
      <div className="p-4 space-y-4 bg-gray-200">
        {/* Select FD Section */}
        <div className="flex items-center space-x-4 mb-6">
          <label className="text-gray-800 font-medium text-sm w-20">Select FD</label>
          <div className="flex-1 max-w-2xl relative">
            <input
              type="text"
              value={data.selectFD}
              onChange={(e) => updateSelectFD(e.target.value)}
              className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-full focus:outline-none"
            />
            <div className="absolute right-0 top-0 h-full w-8 flex">
              <button className="w-6 h-full bg-gray-300 border-l border-gray-400 flex items-center justify-center text-xs hover:bg-gray-400">
                📄
              </button>
              <button className="w-2 h-full bg-gray-300 border-l border-gray-400 flex items-center justify-center hover:bg-gray-400">
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Name Fields Row */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex items-center space-x-2">
            <label className="text-gray-800 font-medium text-sm w-12">Prefix</label>
            <div className="relative">
              <input
                type="text"
                value={data.prefix}
                onChange={(e) => updatePrefix(e.target.value)}
                className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm w-16 pr-6 focus:outline-none focus:bg-white"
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
              className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm w-56 focus:outline-none focus:bg-white"
            />
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-gray-800 font-medium text-sm">Middle</label>
            <input
              type="text"
              value={data.middleName}
              onChange={(e) => updateMiddleName(e.target.value)}
              className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm w-56 focus:outline-none focus:bg-white"
            />
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-gray-800 font-medium text-sm">Last</label>
            <input
              type="text"
              value={data.lastName}
              onChange={(e) => updateLastName(e.target.value)}
              className="px-2 py-1 border-2 border-gray-400 bg-gray-100 text-black text-sm w-56 focus:outline-none focus:bg-white"
            />
          </div>
        </div>

        {/* FD Details Section */}
        <div className="border-2 border-gray-400 bg-gray-100 p-4">
          <h3 className="text-purple-700 font-medium text-sm mb-4">FD Details</h3>
          
          <div className="grid grid-cols-2 gap-x-12 gap-y-4">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Certificate No.</label>
                <input
                  type="text"
                  value={data.certificateNo}
                  onChange={(e) => updateCertificateNo(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Rate</label>
                <input
                  type="text"
                  value={data.rate}
                  onChange={(e) => updateRate(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Deposit Period</label>
                <input
                  type="text"
                  value={data.depositPeriod}
                  onChange={(e) => updateDepositPeriod(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Mode Of Payment (Interest)</label>
                <div className="relative">
                  <input
                    type="text"
                    value={data.modeOfPayment}
                    onChange={(e) => updateModeOfPayment(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 pr-6 focus:outline-none"
                  />
                  <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-600" />
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Maturity Amount</label>
                <input
                  type="text"
                  value={data.maturityAmount}
                  onChange={(e) => updateMaturityAmount(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-48 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Interest Balance</label>
                <input
                  type="text"
                  value={data.interestBalance}
                  onChange={(e) => updateInterestBalance(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-48 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Interest Paid</label>
                <input
                  type="text"
                  value={data.interestPaid}
                  onChange={(e) => updateInterestPaid(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-48 focus:outline-none"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Deposit Date</label>
                <div className="relative">
                  <input
                    type="text"
                    value={data.depositDate}
                    onChange={(e) => updateDepositDate(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 pr-6 focus:outline-none"
                  />
                  <div className="absolute right-1 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-gray-600" />
                    <ChevronDown className="w-3 h-3 text-gray-600" />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Deposit Unit</label>
                <div className="relative">
                  <input
                    type="text"
                    value={data.depositUnit}
                    onChange={(e) => updateDepositUnit(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 pr-6 focus:outline-none"
                  />
                  <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-600" />
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Maturity Date</label>
                <div className="relative">
                  <input
                    type="text"
                    value={data.maturityDate}
                    onChange={(e) => updateMaturityDate(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 pr-6 focus:outline-none"
                  />
                  <div className="absolute right-1 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-gray-600" />
                    <ChevronDown className="w-3 h-3 text-gray-600" />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">FD Amount</label>
                <input
                  type="text"
                  value={data.fdAmount}
                  onChange={(e) => updateFdAmount(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Int. Amount</label>
                <input
                  type="text"
                  value={data.intAmount}
                  onChange={(e) => updateIntAmount(e.target.value)}
                  className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Last Int Payment Date</label>
                <div className="relative">
                  <input
                    type="text"
                    value={data.lastIntPaymentDate}
                    onChange={(e) => updateLastIntPaymentDate(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 pr-6 focus:outline-none"
                  />
                  <div className="absolute right-1 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-gray-600" />
                    <ChevronDown className="w-3 h-3 text-gray-600" />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="text-gray-800 font-medium text-sm w-32">Status</label>
                <div className="relative">
                  <input
                    type="text"
                    value={data.status}
                    onChange={(e) => updateStatus(e.target.value)}
                    className="px-2 py-1 border-2 border-gray-400 bg-white text-black text-sm w-36 pr-6 focus:outline-none"
                  />
                  <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Nominee Details Section */}
        <div className="mt-6">
          <h3 className="text-purple-700 font-medium text-sm mb-4">Nominee Details</h3>
          
          {/* Nominee Table */}
          <div className="border-2 border-gray-400 bg-white relative" style={{ height: '200px' }}>
            {/* Table Header */}
            <div className="grid grid-cols-4 bg-gray-200 border-b-2 border-gray-400 p-2 text-sm font-medium">
              <div>Name</div>
              <div>Address</div>
              <div>Age</div>
              <div>Relation</div>
            </div>
            
            {/* Table Content Area */}
            <div className="p-2 bg-white overflow-auto" style={{ height: '150px' }}>
              {data.nominees.map((nominee, index) => (
                <div key={nominee.id} className="grid grid-cols-4 border-b border-gray-300 py-2">
                  <div className="px-2 text-sm">{nominee.name}</div>
                  <div className="px-2 text-sm">{nominee.address}</div>
                  <div className="px-2 text-sm">{nominee.age}</div>
                  <div className="px-2 text-sm">{nominee.relation}</div>
                </div>
              ))}
              {data.nominees.length === 0 && (
                <div className="text-gray-400 text-center py-8 text-sm">No nominees added</div>
              )}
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

        {/* Footer text */}
        <div className="mt-4 text-xs text-gray-600">
          Co-operative Credit Society Limited.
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
            className="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm border border-gray-500 shadow-sm"
          >
            Save
          </button>
          <button
            className="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm border border-gray-500 shadow-sm"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModifyFdAccount;