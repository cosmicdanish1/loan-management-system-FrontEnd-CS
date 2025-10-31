import React from 'react';
import { Calculator, FileText, Send, Loader2 } from 'lucide-react';
import FormField from '../components/FormField';
import SelectField from '../components/SelectField';
import DataTable from '../components/DataTable';
import { useInterestCalculation } from '../hooks/useInterestCalculation';
import { interestCalculationOptions } from '../constants/options';

const InterestCalculationPosting: React.FC = () => {
  const {
    formData,
    memberRecords,
    isLoading,
    handleInputChange,
    handleMemberLookup,
    handlePrintList,
    handlePost,
    resetForm,
  } = useInterestCalculation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Modern Title Bar */}
        <div className="bg-white rounded-t-xl shadow-lg border border-slate-200">
          <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white px-8 py-6 rounded-t-xl">
            <div className="flex items-center space-x-3">
              <Calculator className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-semibold tracking-wide">Loan Interest Calculation</h1>
                <p className="text-blue-100 text-sm mt-1">Calculate and post interest for loan accounts</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Container */}
        <div className="bg-white rounded-b-xl shadow-lg border-x border-b border-slate-200">
          {/* Parameters Section */}
          <div className="p-8 border-b border-slate-200">
            {/* Top Row - Calc Interest For and Post Date */}
            <div className="flex items-center justify-between mb-6">
              <SelectField
                label="Calc Interest For"
                name="calcInterestFor"
                value={formData.calcInterestFor}
                onChange={handleInputChange}
                options={interestCalculationOptions}
                required
                className="flex-1 mr-8"
              />

              <div className="flex items-center space-x-6">
                <FormField
                  label="Post Date"
                  name="postDate"
                  value={formData.postDate}
                  onChange={handleInputChange}
                  type="date"
                  required
                />

                <button
                  onClick={handlePost}
                  disabled={memberRecords.length === 0}
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg shadow-md hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={18} className="mr-2" />
                  Post
                </button>
              </div>
            </div>

            {/* Second Row - Date Range and Print List */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-6">
                <FormField
                  label="From Date"
                  name="fromDate"
                  value={formData.fromDate}
                  onChange={handleInputChange}
                  type="date"
                  required
                />
                
                <FormField
                  label="To Date"
                  name="toDate"
                  value={formData.toDate}
                  onChange={handleInputChange}
                  type="date"
                  required
                />

                <button
                  onClick={handlePrintList}
                  disabled={isLoading}
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-teal-600 to-teal-700 text-white font-medium rounded-lg shadow-md hover:from-teal-700 hover:to-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 size={18} className="mr-2 animate-spin" />
                  ) : (
                    <FileText size={18} className="mr-2" />
                  )}
                  {isLoading ? 'Loading...' : 'Print List'}
                </button>
              </div>
            </div>

            {/* Third Row - Member Number */}
            <div className="flex items-center">
              <FormField
                label="Member No"
                name="memberNo"
                value={formData.memberNo}
                onChange={handleInputChange}
                placeholder="Enter member number"
                hasLookup
                onLookup={handleMemberLookup}
              />
            </div>
          </div>

          {/* Data Table Section */}
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-800">Member Records</h2>
              {memberRecords.length > 0 && (
                <div className="text-sm text-slate-600">
                  Total Records: <span className="font-medium">{memberRecords.length}</span>
                </div>
              )}
            </div>
            
            <DataTable data={memberRecords} />

            {/* Summary Section */}
            {memberRecords.length > 0 && (
              <div className="mt-6 bg-slate-50 rounded-lg p-6 border border-slate-200">
                <h3 className="text-md font-semibold text-slate-800 mb-4">Calculation Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-slate-600">Total Balance</p>
                    <p className="text-lg font-semibold text-slate-800">
                      ₹{memberRecords.reduce((sum, record) => sum + record.balance, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-slate-600">Total Interest</p>
                    <p className="text-lg font-semibold text-blue-600">
                      ₹{memberRecords.reduce((sum, record) => sum + record.interest, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-slate-600">Total Debit</p>
                    <p className="text-lg font-semibold text-red-600">
                      ₹{memberRecords.reduce((sum, record) => sum + record.debit, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-slate-600">Total Credit</p>
                    <p className="text-lg font-semibold text-green-600">
                      ₹{memberRecords.reduce((sum, record) => sum + record.credit, 0).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterestCalculationPosting;