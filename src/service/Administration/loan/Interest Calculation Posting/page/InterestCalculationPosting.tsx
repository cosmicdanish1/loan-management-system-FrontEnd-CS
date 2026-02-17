import React from 'react';
import {
  Calculator,
  FileText,
  Send,
  Loader2,
  Search,
  RotateCcw,
  ChevronDown,
  IndianRupee,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Database,
  User
} from 'lucide-react';
import { DatePicker } from 'antd';
import MemberLookup from '@/components/shared/MemberLookup/MemberLookup';
import DataTable from '../components/DataTable';
import dayjs from 'dayjs';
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
    isLookupOpen,
    setIsLookupOpen,
    handleMemberSelect
  } = useInterestCalculation();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100">
      {/* Header Area */}
      <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-col md:flex-row md:items-center justify-between gap-3 sticky top-0 z-10 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
              <Calculator size={20} />
            </div>
            Interest Calculation & Posting <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full ml-2 font-bold ring-1 ring-indigo-200">v3.0 - Standardized</span>
          </h1>
          <p className="text-slate-500 text-xs mt-1">Manage and post interest for loan members (Unified Date Handling)</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetForm}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg text-sm font-medium transition-all flex items-center gap-2"
          >
            <RotateCcw size={16} />
            Reset
          </button>
          <button
            onClick={handlePost}
            disabled={memberRecords.length === 0}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-md shadow-indigo-100 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
          >
            <Send size={16} />
            Post Transaction
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-3 lg:p-4">
        <div className="max-w-7xl mx-auto space-y-3">

          {/* Top Panel: Settings & Parameters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

            {/* Calculation Mode Card */}
            <div className="lg:col-span-8 border-2 border-indigo-400 rounded-xl p-3 bg-gradient-to-r from-indigo-50 to-blue-50 shadow-md">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-indigo-600 text-white px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm">
                  Calculation Scope
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-indigo-900 font-bold text-xs uppercase mb-1.5 block">Interest Type</label>
                    <div className="relative group">
                      <select
                        name="calcInterestFor"
                        value={formData.calcInterestFor}
                        onChange={(e) => handleInputChange('calcInterestFor', e.target.value)}
                        className="w-full bg-white border-2 border-indigo-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all appearance-none cursor-pointer group-hover:border-indigo-300 shadow-sm"
                      >
                        <option value="">Select Calculation Type</option>
                        {interestCalculationOptions.map(opt => (
                          <option key={opt.id} value={opt.id}>{opt.name}</option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-indigo-400">
                        <ChevronDown size={18} />
                      </div>
                    </div>
                  </div>
                </div>

                {formData.calcInterestFor === 'yearly_fund_process' ? (
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mt-3 flex items-start gap-3">
                    <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600 shrink-0">
                      <TrendingUp size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-indigo-900">Yearly Fund Processing Active</h3>
                      <p className="text-xs text-indigo-700 mt-1 leading-relaxed">
                        This mode applies global business rules:
                        <span className="font-semibold block mt-1">• Interest on Opening Balance (Configured Rate)</span>
                        <span className="font-semibold block">• Monthly Contribution Interest (Slab Chart)</span>
                        <span className="font-semibold block">• Dividend Payout & Group Insurance Deduction</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {formData.calcInterestFor === 'specific_member' && (
                      <div className="animate-in fade-in slide-in-from-top-2 duration-300 mt-3">
                        <label className="text-indigo-900 font-bold text-xs uppercase mb-1.5 block">Member Number</label>
                        <div className="flex flex-col gap-2">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              name="memberNo"
                              value={formData.memberNo}
                              onChange={(e) => handleInputChange('memberNo', e.target.value)}
                              placeholder="Search MBNo"
                              className="flex-1 bg-white border-2 border-indigo-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                            />
                            <button
                              onClick={handleMemberLookup}
                              className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
                            >
                              <Search size={20} />
                            </button>
                          </div>
                          {formData.memberName && (
                            <div className="px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg font-bold text-[11px] flex items-center gap-2 animate-in fade-in zoom-in duration-300">
                              <User size={14} className="text-indigo-400" />
                              {formData.memberName}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
                  <div className="flex flex-col">
                    <label className="text-indigo-900 font-bold text-xs uppercase mb-1.5 block">
                      {formData.calcInterestFor === 'yearly_fund_process' ? 'Financial Year Start' : 'From Date'}
                    </label>
                    <DatePicker
                      value={dayjs(formData.fromDate)}
                      onChange={(date) => handleInputChange('fromDate', date ? date.format('YYYY-MM-DD') : '')}
                      format="DD-MMM-YYYY"
                      className="w-full h-[42px] border-2 border-indigo-200 rounded-xl hover:border-indigo-400 focus:border-indigo-500 shadow-sm"
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-indigo-900 font-bold text-xs uppercase mb-1.5 block">
                      {formData.calcInterestFor === 'yearly_fund_process' ? 'Financial Year End' : 'To Date'}
                    </label>
                    <DatePicker
                      value={dayjs(formData.toDate)}
                      onChange={(date) => handleInputChange('toDate', date ? date.format('YYYY-MM-DD') : '')}
                      format="DD-MMM-YYYY"
                      className="w-full h-[42px] border-2 border-indigo-200 rounded-xl hover:border-indigo-400 focus:border-indigo-500 shadow-sm"
                    />
                  </div>

                  {formData.calcInterestFor !== 'yearly_fund_process' && (
                    <div className="flex flex-col col-span-2 lg:col-span-1">
                      <label className="text-indigo-900 font-bold text-xs uppercase mb-1.5 block">Int. Rate (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.interestRate}
                        onChange={(e) => handleInputChange('interestRate', parseFloat(e.target.value))}
                        className="w-full h-[42px] bg-white border-2 border-indigo-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions & Posting Card */}
            <div className="lg:col-span-4 border-2 border-emerald-400 rounded-xl p-3 bg-gradient-to-r from-emerald-50 to-teal-50 shadow-md">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-emerald-600 text-white px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm">
                  Posting Parameters
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-emerald-900 font-bold text-xs uppercase mb-1.5 block">Posting Date</label>
                  <DatePicker
                    value={dayjs(formData.postDate)}
                    onChange={(date) => handleInputChange('postDate', date ? date.format('YYYY-MM-DD') : '')}
                    format="DD-MMM-YYYY"
                    className="w-full h-[42px] border-2 border-emerald-200 rounded-xl hover:border-emerald-400 focus:border-emerald-500 shadow-sm"
                  />
                </div>

                <div className="pt-2">
                  <button
                    onClick={handlePrintList}
                    className="w-full py-3 bg-white border-2 border-emerald-600 text-emerald-700 font-bold rounded-xl hover:bg-emerald-600 hover:text-white transition-all duration-300 flex items-center justify-center gap-2 group shadow-sm"
                  >
                    <FileText size={18} className="group-hover:scale-110 transition-transform" />
                    Preview Interest List
                  </button>
                  <p className="text-[10px] text-emerald-600 mt-2 text-center opacity-70">
                    Verify all records before clicking 'Post Transaction'
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Records Table Card */}
          <div className="bg-white border-2 border-slate-200 rounded-xl shadow-lg overflow-hidden flex flex-col min-h-[350px]">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-slate-200 p-1.5 rounded-lg text-slate-600">
                  <Database size={18} />
                </div>
                <h2 className="text-base font-bold text-slate-800 tracking-tight">Interest Preview Records</h2>
              </div>

              <div className="flex items-center gap-4">
                {memberRecords.length > 0 && (
                  <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold border border-indigo-200">
                    {memberRecords.length} Records Found
                  </span>
                )}
                {isLoading && (
                  <div className="flex items-center gap-2 text-indigo-600 font-medium text-xs">
                    <Loader2 size={16} className="animate-spin" />
                    Processing...
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-auto p-2">
              <DataTable data={memberRecords} />

              {memberRecords.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <div className="bg-slate-100 p-4 rounded-full mb-4">
                    <Search size={32} strokeWidth={1.5} />
                  </div>
                  <p className="text-sm font-medium">No calculation records available</p>
                  <p className="text-xs mt-1">Adjust parameters and refresh to see preview</p>
                </div>
              )}
            </div>
          </div>

          {/* Summary Cards */}
          {memberRecords.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500">

              <div className="bg-white border-l-4 border-indigo-500 rounded-xl p-3 shadow-md flex items-center gap-3 transition-transform hover:scale-[1.02]">
                <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
                  <IndianRupee size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Principal</p>
                  <p className="text-lg font-black text-slate-800 leading-none mt-1">
                    ₹{memberRecords.reduce((sum, r) => sum + r.balance, 0).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="bg-white border-l-4 border-blue-500 rounded-xl p-3 shadow-md flex items-center gap-3 transition-transform hover:scale-[1.02]">
                <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Accrued Interest</p>
                  <p className="text-lg font-black text-blue-600 leading-none mt-1">
                    ₹{memberRecords.reduce((sum, r) => sum + r.interest, 0).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="bg-white border-l-4 border-red-500 rounded-xl p-3 shadow-md flex items-center gap-3 transition-transform hover:scale-[1.02]">
                <div className="bg-red-50 p-2.5 rounded-xl text-red-600">
                  <ArrowUpRight size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Debits</p>
                  <p className="text-lg font-black text-red-600 leading-none mt-1">
                    ₹{memberRecords.reduce((sum, r) => sum + r.debit, 0).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="bg-white border-l-4 border-emerald-500 rounded-xl p-3 shadow-md flex items-center gap-3 transition-transform hover:scale-[1.02]">
                <div className="bg-emerald-50 p-2.5 rounded-xl text-emerald-600">
                  <ArrowDownLeft size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Credits</p>
                  <p className="text-lg font-black text-emerald-600 leading-none mt-1">
                    ₹{memberRecords.reduce((sum, r) => sum + r.credit, 0).toLocaleString()}
                  </p>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* Member Lookup Modal - Tailwind Implementation */}
      {isLookupOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden border border-slate-200 relative">
            <button
              onClick={() => setIsLookupOpen(false)}
              className="absolute top-4 right-4 z-[110] p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
            >
              <Database size={16} className="text-slate-600" />
            </button>
            <MemberLookup
              isModal={true}
              onSelect={(member) => {
                handleMemberSelect(member);
              }}
              onClose={() => setIsLookupOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default InterestCalculationPosting;
