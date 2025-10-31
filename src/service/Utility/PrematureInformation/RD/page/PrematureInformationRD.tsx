import React, { useState } from 'react';
import { FileText } from 'lucide-react';

const PrematureInformationRD: React.FC = () => {
  const [formData, setFormData] = useState({
    memberNo: '',
    accountNo: '',
    fromDate: '19-06-2001',
    toDate: '01-04-2015',
    interestRate: '',
    installmentAmount: '',
    name: '',
    duration: '',
    applicableInterestRate: '0.00',
    balance: '0.00',
    product: '0.00',
    interest: '0.00',
    total: '0.00'
  });

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Window Container - Modern styling */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar - Modern design */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 border-b border-blue-700">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-white" />
              <h1 className="text-white font-semibold text-lg tracking-wide">
                Premature Information For Recurring Deposit
              </h1>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-8 bg-gradient-to-b from-slate-50 to-white">

            {/* Account Details Section */}
            <div className="border-2 border-slate-300 rounded-lg p-6 mb-8 bg-white shadow-sm">
              <h2 className="text-slate-700 font-semibold text-base mb-6 border-b border-slate-200 pb-3">
                Account Details
              </h2>

              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[140px] text-right">
                    Member No.
                  </label>
                  <input
                    type="text"
                    value={formData.memberNo}
                    onChange={(e) => updateField('memberNo', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[140px] text-right">
                    Account No.
                  </label>
                  <select
                    value={formData.accountNo}
                    onChange={(e) => updateField('accountNo', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="">Select Account</option>
                    <option value="RD001">RD001</option>
                    <option value="RD002">RD002</option>
                  </select>
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[140px] text-right">
                    From Date
                  </label>
                  <select
                    value={formData.fromDate}
                    onChange={(e) => updateField('fromDate', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="19-06-2001">19-06-2001</option>
                  </select>
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[140px] text-right">
                    To Date
                  </label>
                  <select
                    value={formData.toDate}
                    onChange={(e) => updateField('toDate', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="01-04-2015">01-04-2015</option>
                  </select>
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[140px] text-right">
                    Interest Rate
                  </label>
                  <input
                    type="text"
                    value={formData.interestRate}
                    onChange={(e) => updateField('interestRate', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[140px] text-right">
                    Installment Amount
                  </label>
                  <input
                    type="text"
                    value={formData.installmentAmount}
                    onChange={(e) => updateField('installmentAmount', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Premature Details Section */}
            <div className="border-2 border-slate-300 rounded-lg p-6 mb-8 bg-white shadow-sm">
              <h2 className="text-slate-700 font-semibold text-base mb-6 border-b border-slate-200 pb-3">
                Premature Details
              </h2>

              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[200px] text-right">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => updateField('duration', e.target.value)}
                    className="flex-1 max-w-md px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[200px] text-right">
                    Applicable Interest Rate
                  </label>
                  <input
                    type="text"
                    value={formData.applicableInterestRate}
                    readOnly
                    className="flex-1 max-w-md px-3 py-2 border-2 border-slate-300 rounded-lg bg-slate-50 text-red-600 font-semibold text-sm text-right"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[200px] text-right">
                    Balance
                  </label>
                  <input
                    type="text"
                    value={formData.balance}
                    readOnly
                    className="flex-1 max-w-md px-3 py-2 border-2 border-slate-300 rounded-lg bg-slate-50 text-red-600 font-semibold text-sm text-right"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[200px] text-right">
                    Product
                  </label>
                  <input
                    type="text"
                    value={formData.product}
                    readOnly
                    className="flex-1 max-w-md px-3 py-2 border-2 border-slate-300 rounded-lg bg-slate-50 text-red-600 font-semibold text-sm text-right"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[200px] text-right">
                    Interest
                  </label>
                  <input
                    type="text"
                    value={formData.interest}
                    readOnly
                    className="flex-1 max-w-md px-3 py-2 border-2 border-slate-300 rounded-lg bg-slate-50 text-red-600 font-semibold text-sm text-right"
                  />
                </div>

                <div className="flex items-center gap-4 pt-3 border-t border-slate-200">
                  <label className="text-slate-700 font-bold text-sm min-w-[200px] text-right">
                    Total (Balance+Interest)
                  </label>
                  <input
                    type="text"
                    value={formData.total}
                    readOnly
                    className="flex-1 max-w-md px-3 py-2 border-2 border-slate-400 rounded-lg bg-slate-100 text-red-600 font-bold text-sm text-right"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-8">
              <button className="flex items-center gap-2 w-full sm:w-auto min-w-[120px] px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm justify-center">
                Calculate
              </button>
              <button className="flex items-center gap-2 w-full sm:w-auto min-w-[120px] px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm justify-center">
                Cancel
              </button>
              <button className="flex items-center gap-2 w-full sm:w-auto min-w-[120px] px-8 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm justify-center">
                Exit
              </button>
            </div>

            {/* Info Section */}
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800 text-sm">
                <strong>Note:</strong> This tool calculates premature withdrawal information for Recurring Deposit accounts.
                Enter the required details and click Calculate to get the premature withdrawal amount.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrematureInformationRD;