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
    <div className="h-screen flex flex-col overflow-auto bg-slate-50">
      <div className="max-w-7xl mx-auto p-3">
        {/* Main Content Container */}
        <div className="bg-white rounded-lg shadow-lg border border-slate-200">
          {/* Parameters Section */}
          <div className="p-4 border-b border-slate-200">
            {/* Top Row - Calc Interest For and Post Date */}
            <div className="flex items-center justify-between mb-3">
              <SelectField
                label="Calc Interest For"
                name="calcInterestFor"
                value={formData.calcInterestFor}
                onChange={handleInputChange}
                options={interestCalculationOptions}
                required
                className="flex-1 mr-6"
              />

              <div className="flex items-center gap-4">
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
                  className="inline-flex items-center px-5 py-2 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} className="mr-2" />
                  Post
                </button>
              </div>
            </div>

            {/* Second Row - Date Range and Print List */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4">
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
                  className="inline-flex items-center px-5 py-2 bg-teal-600 text-white font-medium rounded-lg shadow-sm hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 size={16} className="mr-2 animate-spin" />
                  ) : (
                    <FileText size={16} className="mr-2" />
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
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-800">Member Records</h2>
              {memberRecords.length > 0 && (
                <div className="text-sm text-slate-600">
                  Total Records: <span className="font-medium">{memberRecords.length}</span>
                </div>
              )}
            </div>
            
            <DataTable data={memberRecords} />

            {/* Summary Section */}
            {memberRecords.length > 0 && (
              <div className="mt-4 bg-slate-50 rounded-lg p-4 border border-slate-200 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-800 mb-3">Calculation Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="text-center">
                    <p className="text-xs text-slate-600">Total Balance</p>
                    <p className="text-base font-semibold text-slate-800">
                      ₹{memberRecords.reduce((sum, record) => sum + record.balance, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-600">Total Interest</p>
                    <p className="text-base font-semibold text-blue-600">
                      ₹{memberRecords.reduce((sum, record) => sum + record.interest, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-600">Total Debit</p>
                    <p className="text-base font-semibold text-red-600">
                      ₹{memberRecords.reduce((sum, record) => sum + record.debit, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-600">Total Credit</p>
                    <p className="text-base font-semibold text-green-600">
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
