import React, { useState } from 'react';
import { Search, FileText } from 'lucide-react';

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
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Main Content */}
      <div className="flex-1 p-3 overflow-auto">

        {/* Member Input Section */}
        <div className="border border-slate-200 rounded p-3 mb-3 bg-slate-50 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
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
              className="px-3 py-2 border border-slate-200 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm w-full lg:w-80"
              placeholder="Enter member number"
            />
          </div>

          {/* Details Section */}
          <div className="mb-3">
            <label className="text-purple-700 font-semibold text-sm block mb-2">
              Details
            </label>
            <div className="bg-white border border-slate-200 rounded p-3 min-h-[60px] flex items-center shadow-sm">
              <span className="text-slate-700 text-sm">
                {formData.details || 'Enter member number to view details'}
              </span>
            </div>
          </div>

          {/* Division/RO and Branch */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div>
              <label className="text-purple-700 font-semibold text-sm block mb-2">
                Division/RO <span className="text-blue-600 font-bold">*</span>
              </label>
              <select
                value={formData.divisionRO}
                onChange={(e) => updateField('divisionRO', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm shadow-sm"
              >
                <option value="">Select Division/RO</option>
                <option value="DIV001">Division 001</option>
                <option value="DIV002">Division 002</option>
                <option value="RO001">Regional Office 001</option>
              </select>
            </div>

            <div>
              <label className="text-purple-700 font-semibold text-sm block mb-2">
                Branch <span className="text-blue-600 font-bold">*</span>
              </label>
              <select
                value={formData.branch}
                onChange={(e) => updateField('branch', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm shadow-sm"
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
        <div className="border border-slate-200 rounded overflow-hidden bg-white shadow-sm">
          <div className="bg-purple-600 border-b border-purple-700">
            <div className="grid grid-cols-12 gap-0">
              <div className="col-span-2 px-3 py-2 border-r border-purple-400">
                <h3 className="text-white font-semibold text-sm">Code</h3>
              </div>
              <div className="col-span-7 px-3 py-2 border-r border-purple-400">
                <h3 className="text-white font-semibold text-sm">Head Name</h3>
              </div>
              <div className="col-span-3 px-3 py-2">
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
                <div className="col-span-2 px-3 py-2 border-r border-slate-200">
                  <span className="text-slate-700 text-sm font-mono">{item.code}</span>
                </div>
                <div className="col-span-7 px-3 py-2 border-r border-slate-200">
                  <span className="text-slate-700 text-sm">{item.headName}</span>
                </div>
                <div className="col-span-3 px-3 py-2">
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
          <div className="bg-slate-100 border-t border-slate-300">
            <div className="grid grid-cols-12 gap-0">
              <div className="col-span-9 px-3 py-2 border-r border-slate-300">
                <span className="text-slate-800 font-bold text-sm">Total Balance</span>
              </div>
              <div className="col-span-3 px-3 py-2">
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
        <div className="flex justify-center gap-3 mt-3">
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded shadow-sm transition-all duration-200 text-sm"
          >
            <Search className="w-4 h-4" />
            Search Member
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded shadow-sm transition-all duration-200 text-sm"
          >
            <FileText className="w-4 h-4" />
            Print Report
          </button>
        </div>

        {/* Info Section */}
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
          <p className="text-blue-800 text-sm">
            <strong>Instructions:</strong> Enter member number to view account balances.
            Use PgUp key to browse member list. Select Division/RO and Branch for filtering.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MemberBalance;
