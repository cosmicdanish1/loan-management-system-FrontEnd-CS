import React, { useState } from 'react';
import { User, Search, FileText } from 'lucide-react';

interface BalanceItem {
  code: string;
  headName: string;
  balance: number;
}

const MemberBalance: React.FC = () => {
  const [formData, setFormData] = useState({
    memberNumber: '',
    details: '',
    divisionRO: '',
    branch: ''
  });

  const [balances] = useState<BalanceItem[]>([
    { code: 'SB001', headName: 'Savings Account', balance: 25000.00 },
    { code: 'RD001', headName: 'Recurring Deposit', balance: 15000.00 },
    { code: 'FD001', headName: 'Fixed Deposit', balance: 50000.00 },
    { code: 'LN001', headName: 'Loan Account', balance: -12000.00 },
    { code: 'SH001', headName: 'Share Capital', balance: 5000.00 }
  ]);

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = () => {
    // Simulate member search
    if (formData.memberNumber) {
      setFormData(prev => ({
        ...prev,
        details: `Member: John Doe - ${formData.memberNumber}`
      }));
    }
  };



  const getTotalBalance = () => {
    return balances.reduce((total, item) => total + item.balance, 0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Window Container - Matching screenshot layout */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar - Modern design */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 border-b border-blue-700">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-white" />
              <h1 className="text-white font-semibold text-lg tracking-wide">
                Member Balances
              </h1>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-8 bg-gradient-to-b from-slate-50 to-white">

            {/* Member Input Section */}
            <div className="border-2 border-slate-300 rounded-lg p-6 mb-8 bg-white shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <label className="text-purple-700 font-semibold text-sm">
                    Member Number
                  </label>
                  <div className="text-blue-600 text-xs font-medium">
                    (For List Press PgUp Key)
                  </div>
                </div>
                <input
                  type="text"
                  value={formData.memberNumber}
                  onChange={(e) => updateField('memberNumber', e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="px-4 py-3 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm w-full lg:w-80"
                  placeholder="Enter member number"
                />

              </div>

              {/* Details Section */}
              <div className="mb-6">
                <label className="text-purple-700 font-semibold text-sm block mb-3">
                  Details
                </label>
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200 rounded-lg p-4 min-h-[80px] flex items-center shadow-sm">
                  <span className="text-slate-700 text-sm font-medium">
                    {formData.details || 'Enter member number to view details'}
                  </span>
                </div>
              </div>

              {/* Division/RO and Branch */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className="text-purple-700 font-semibold text-sm block mb-3">
                    Division/RO <span className="text-blue-600 font-bold">*</span>
                  </label>
                  <select
                    value={formData.divisionRO}
                    onChange={(e) => updateField('divisionRO', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm shadow-sm"
                  >
                    <option value="">Select Division/RO</option>
                    <option value="DIV001">Division 001</option>
                    <option value="DIV002">Division 002</option>
                    <option value="RO001">Regional Office 001</option>
                  </select>
                </div>

                <div>
                  <label className="text-purple-700 font-semibold text-sm block mb-3">
                    Branch <span className="text-blue-600 font-bold">*</span>
                  </label>
                  <select
                    value={formData.branch}
                    onChange={(e) => updateField('branch', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm shadow-sm"
                  >
                    <option value="">Select Branch</option>
                    <option value="BR001">Main Branch</option>
                    <option value="BR002">City Branch</option>
                    <option value="BR003">Market Branch</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Balance Table */}
            <div className="border-2 border-slate-300 rounded-lg overflow-hidden bg-white shadow-lg">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 border-b border-purple-700">
                <div className="grid grid-cols-12 gap-0">
                  <div className="col-span-2 px-6 py-4 border-r border-purple-400">
                    <h3 className="text-white font-semibold text-sm">Code</h3>
                  </div>
                  <div className="col-span-7 px-6 py-4 border-r border-purple-400">
                    <h3 className="text-white font-semibold text-sm">Head Name</h3>
                  </div>
                  <div className="col-span-3 px-6 py-4">
                    <h3 className="text-white font-semibold text-sm text-right">Balance</h3>
                  </div>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {balances.map((item, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-12 gap-0 border-b border-slate-200 hover:bg-slate-50 transition-colors duration-150"
                  >
                    <div className="col-span-2 px-4 py-3 border-r border-slate-200">
                      <span className="text-slate-700 text-sm font-mono">{item.code}</span>
                    </div>
                    <div className="col-span-7 px-4 py-3 border-r border-slate-200">
                      <span className="text-slate-700 text-sm">{item.headName}</span>
                    </div>
                    <div className="col-span-3 px-4 py-3">
                      <span className={`text-sm font-semibold text-right block ${item.balance >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                        ₹{Math.abs(item.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        {item.balance < 0 ? ' (Dr)' : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Row */}
              <div className="bg-gradient-to-r from-slate-100 to-slate-200 border-t-2 border-slate-400">
                <div className="grid grid-cols-12 gap-0">
                  <div className="col-span-9 px-4 py-3 border-r border-slate-300">
                    <span className="text-slate-800 font-bold text-sm">Total Balance</span>
                  </div>
                  <div className="col-span-3 px-4 py-3">
                    <span className={`text-sm font-bold text-right block ${getTotalBalance() >= 0 ? 'text-green-700' : 'text-red-700'
                      }`}>
                      ₹{Math.abs(getTotalBalance()).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      {getTotalBalance() < 0 ? ' (Dr)' : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 mt-6">
              <button
                onClick={handleSearch}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm"
              >
                <Search className="w-4 h-4" />
                Search Member
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm"
              >
                <FileText className="w-4 h-4" />
                Print Report
              </button>
            </div>

            {/* Info Section */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800 text-sm">
                <strong>Instructions:</strong> Enter member number to view account balances.
                Use PgUp key to browse member list. Select Division/RO and Branch for filtering.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberBalance;
