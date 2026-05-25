import React from 'react';
import { Save, Search, Database, User, ShieldCheck, Info, Users, Calendar, DollarSign, Loader2, RefreshCcw, X } from 'lucide-react';
import MemberLookup from '@/components/shared/MemberLookup/MemberLookup';
import { useChangeLoanSuretyForm } from '../hooks/useChangeLoanSuretyForm';
import { motion } from 'framer-motion';

const ChangeLoanSuretyForm: React.FC = () => {
  const {
    formData,
    errors,
    loanCases,
    isSubmitting,
    isLoadingCases,
    isLookupOpen,
    setIsLookupOpen,
    handleInputChange,
    handleSubmit,
    resetForm,
    handleLookup,
    handleMemberSelect,
    fetchLoanDetails
  } = useChangeLoanSuretyForm();

  return (
    <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900 border border-slate-200">

      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-3 py-2 md:px-4 md:py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="bg-indigo-600 p-1.5 md:p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-2 ring-indigo-50">
            <Database size={16} className="md:w-[18px] md:h-[18px]" />
          </div>
          <div>
            <h1 className="text-xs md:text-sm font-black text-slate-800 tracking-tight leading-none uppercase">Change Loan Surety</h1>
            <div className="flex items-center gap-1.5 mt-1 text-[8px] md:text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
              <ShieldCheck size={10} className="text-indigo-500" /> Administrative Guarantor Update
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`h-8 md:h-9 px-3 md:px-4 rounded-xl text-[9px] md:text-[10px] font-black shadow-md transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest ${isSubmitting
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100'
              }`}
          >
            {isSubmitting ? (
              <Loader2 size={12} className="animate-spin md:w-[14px] md:h-[14px]" />
            ) : (
              <Save size={12} className="md:w-[14px] md:h-[14px]" />
            )}
            {isSubmitting ? 'Processing...' : 'Commit Changes'}
          </button>
        </div>
      </div>

      {/* Workspace */}
      <div className="flex-1 overflow-auto p-2 md:p-4 bg-slate-50/50">
        <div className="mx-auto space-y-3 md:space-y-4">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 text-slate-900">

            {/* Borrower & Loan Reference Card */}
            <div className="lg:col-span-12 xl:col-span-8 space-y-3 md:space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
              >
                <div className="bg-slate-50 border-b border-slate-100 px-3 py-2 md:px-4 md:py-2.5 flex items-center justify-between">
                  <h3 className="text-[9px] md:text-[10px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-2">
                    <User size={12} className="text-indigo-500 md:w-[14px] md:h-[14px]" />
                    Borrower Identity & Case Reference
                  </h3>
                </div>
                <div className="p-3 md:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  <div className="space-y-1">
                    <label className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Member Reference</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={formData.memberNumber}
                          onChange={(e) => handleInputChange('memberNumber', e.target.value)}
                          className={`w-full h-8 md:h-9 pl-3 pr-2 bg-slate-50 border ${errors.memberNumber ? 'border-red-400' : 'border-slate-100'} rounded-lg text-[10px] md:text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner uppercase`}
                          placeholder="Enter MBNO..."
                        />
                      </div>
                      <button
                        onClick={() => handleLookup('memberNumber')}
                        className="h-8 md:h-9 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-all flex items-center justify-center shadow-lg active:scale-95"
                      >
                        <Search size={12} className="md:w-[14px] md:h-[14px]" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Legal Signature Name</label>
                    <input
                      type="text"
                      value={formData.memberName}
                      readOnly
                      className="w-full h-8 md:h-9 px-3 bg-slate-100 border border-slate-200 rounded-lg text-[10px] md:text-xs font-bold text-slate-500 outline-none cursor-not-allowed"
                      placeholder="Verified borrower name"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Loan Case Resolution</label>
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="flex-1 relative">
                        {isLoadingCases && (
                          <div className="absolute inset-0 z-10 bg-white/50 flex items-center justify-center rounded-lg">
                            <Loader2 size={14} className="animate-spin text-indigo-600 md:w-[16px] md:h-[16px]" />
                          </div>
                        )}
                        {loanCases.length > 0 ? (
                          <select
                            className={`w-full h-8 md:h-9 px-3 bg-slate-50 border ${errors.loanCaseNo ? 'border-red-400' : 'border-slate-100'} rounded-lg text-[10px] md:text-[11px] font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner appearance-none cursor-pointer`}
                            value={formData.loanCaseNo || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              // Always sync loanCaseNo into formData immediately so
                              // validation sees the value before the async fetch finishes.
                              handleInputChange('loanCaseNo', val);
                              if (val) fetchLoanDetails(val);
                            }}
                          >
                            <option value="">Select Loan Case</option>
                            {loanCases.map(lc => (
                              <option key={lc.loanCaseNo || lc.loancaseno} value={lc.loanCaseNo || lc.loancaseno}>
                                #{lc.loanCaseNo || lc.loancaseno} - {lc.loanType || lc.loantype} | ₹{parseFloat(lc.loanAmount || lc.loan_amt || '0').toLocaleString()} [{lc.status || 'PENDING'}]
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="relative w-full">
                            <input
                              type="text"
                              value={formData.loanCaseNo}
                              readOnly
                              className="w-full h-8 md:h-9 px-3 bg-slate-100 border border-slate-200 rounded-lg text-[10px] md:text-xs font-bold text-slate-400 cursor-not-allowed"
                              placeholder={isLoadingCases ? "Loading cases..." : "Choose member to load cases"}
                            />
                          </div>
                        )}
                      </div>
                      {formData.loanCaseNo && (
                        <div className="px-2 md:px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg font-black text-[9px] md:text-[10px] shadow-sm flex items-center gap-1 md:gap-2 whitespace-nowrap">
                          <ShieldCheck size={10} className="md:w-[12px] md:h-[12px]" />
                          FOUND: {formData.loanCaseNo}
                        </div>
                      )}
                      {!formData.loanCaseNo && formData.memberNumber && (
                        <button
                          onClick={() => handleInputChange('memberNumber', formData.memberNumber)}
                          className="h-8 md:h-9 px-3 bg-slate-50 hover:bg-white border border-slate-200 text-indigo-600 rounded-lg transition-all flex items-center justify-center shadow-sm active:scale-95"
                          title="Refresh Case List"
                        >
                          <RefreshCcw size={12} className={isLoadingCases ? 'animate-spin md:w-[14px] md:h-[14px]' : 'md:w-[14px] md:h-[14px]'} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Sanction Date</label>
                    <div className="relative">
                      <Calendar size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 md:w-[12px] md:h-[12px]" />
                      <input
                        type="text"
                        value={formData.sanctionDate}
                        readOnly
                        className="w-full h-8 md:h-9 pl-8 md:pl-9 pr-3 bg-slate-50 border border-slate-100 rounded-lg text-[10px] md:text-xs font-bold text-slate-600 outline-none cursor-not-allowed shadow-inner"
                        placeholder="YYYY-MM-DD"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Sanction Amount</label>
                    <div className="relative">
                      <DollarSign size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 md:w-[12px] md:h-[12px]" />
                      <input
                        type="text"
                        value={formData.sanctionAmount ? `₹ ${parseFloat(formData.sanctionAmount).toLocaleString()}` : ''}
                        readOnly
                        className="w-full h-8 md:h-9 pl-8 md:pl-9 pr-3 bg-slate-50 border border-slate-100 rounded-lg text-[10px] md:text-xs font-black text-emerald-600 outline-none cursor-not-allowed shadow-inner text-right"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-tight ml-1">Office / Unit Mapping</label>
                    <input
                      type="text"
                      value={formData.office}
                      readOnly
                      className="w-full h-8 md:h-9 px-3 bg-slate-100 border border-slate-200 rounded-lg text-[10px] md:text-xs font-bold text-slate-500 outline-none cursor-not-allowed"
                      placeholder="Organizational unit..."
                    />
                  </div>
                </div>
              </motion.div>

              {/* Additional Info Capsule */}
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-3 md:p-4 flex items-center gap-3 md:gap-4 shadow-sm opacity-80">
                <div className="bg-white p-1.5 md:p-2 rounded-xl text-indigo-600 shadow-sm shrink-0">
                  <Info size={16} className="md:w-[18px] md:h-[18px]" />
                </div>
                <p className="text-[9px] md:text-[10px] text-indigo-900 font-bold leading-relaxed uppercase tracking-tighter">
                  Surety reconfiguration requires verified member status. Once committed, the new guarantor data will be synchronized across the live ledger and pending tables.
                </p>
              </div>
            </div>

            {/* Guarantor Protocol Registry */}
            <div className="lg:col-span-12 xl:col-span-4 space-y-3 md:space-y-4">
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm h-full flex flex-col"
              >
                <div className="bg-slate-900 px-3 py-2 md:px-4 md:py-2.5 flex items-center justify-between shrink-0">
                  <h3 className="text-[9px] md:text-[10px] font-black text-white tracking-widest uppercase flex items-center gap-2">
                    <Users size={12} className="text-indigo-400 md:w-[14px] md:h-[14px]" />
                    Guarantor Protocol
                  </h3>
                </div>
                <div className="p-3 md:p-4 space-y-3 md:space-y-4 flex-1">
                  {/* Surety 1 */}
                  <div className="space-y-2 p-2 md:p-3 rounded-xl bg-slate-50 border border-slate-100 transition-all hover:border-indigo-200">
                    <div className="flex items-center justify-between">
                      <label className="text-[8px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest">Guarantor 01 *</label>
                      <button
                        onClick={() => handleLookup('surety1')}
                        className="text-[7px] md:text-[8px] font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-tighter"
                      >
                        Lookup Registry
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formData.surety1}
                      onChange={(e) => handleInputChange('surety1', e.target.value)}
                      className={`w-full h-8 md:h-9 px-3 bg-white border ${errors.surety1 ? 'border-red-400' : 'border-slate-200'} rounded-lg text-[10px] md:text-xs font-mono font-black text-indigo-600 outline-none focus:border-indigo-500 transition-all uppercase`}
                      placeholder="MBNO"
                    />
                    {formData.surety1Name && (
                      <div className="px-2 py-1 md:py-1.5 bg-indigo-50/50 rounded-lg border border-indigo-100/30 text-[9px] md:text-[10px] font-black text-indigo-900 truncate">
                        {formData.surety1Name}
                      </div>
                    )}
                  </div>

                  {/* Surety 2 */}
                  <div className="space-y-2 p-2 md:p-3 rounded-xl bg-slate-50 border border-slate-100 transition-all hover:border-indigo-200">
                    <div className="flex items-center justify-between">
                      <label className="text-[8px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest">Guarantor 02</label>
                      <button
                        onClick={() => handleLookup('surety2')}
                        className="text-[7px] md:text-[8px] font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-tighter"
                      >
                        Lookup Registry
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formData.surety2}
                      onChange={(e) => handleInputChange('surety2', e.target.value)}
                      className="w-full h-8 md:h-9 px-3 bg-white border border-slate-200 rounded-lg text-[10px] md:text-xs font-mono font-black text-indigo-600 outline-none focus:border-indigo-500 transition-all uppercase"
                      placeholder="MBNO"
                    />
                    {formData.surety2Name && (
                      <div className="px-2 py-1 md:py-1.5 bg-indigo-50/50 rounded-lg border border-indigo-100/30 text-[9px] md:text-[10px] font-black text-indigo-900 truncate">
                        {formData.surety2Name}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              <button
                onClick={resetForm}
                className="w-full h-9 md:h-10 px-6 bg-white border border-slate-200 text-slate-500 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
              >
                Reset Ledger
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Global Footer */}
      <div className="px-4 md:px-6 py-2 md:py-3 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
        <div className="flex items-center gap-2">
          <Database size={10} className="text-slate-400 md:w-[12px] md:h-[12px]" />
          <span className="text-[9px] md:text-[10px] font-bold text-slate-500 uppercase tracking-tight">Financial Governance - Nagpur Terminal</span>
        </div>
        <div className="flex items-center gap-3 md:gap-4">
          <div className="flex items-center gap-1 md:gap-1.5 text-indigo-500">
            <ShieldCheck size={10} className="md:w-[12px] md:h-[12px]" />
            <span className="text-[8px] md:text-[9px] font-black uppercase">Standard Compliant</span>
          </div>
          <div className="w-px h-2.5 md:h-3 bg-slate-200"></div>
          <span className="text-[8px] md:text-[9px] font-bold text-slate-300 uppercase tracking-widest">SURETY_UPDATE_V1.1</span>
        </div>
      </div>

      {/* Member Lookup Modal - Tailwind Implementation */}
      {isLookupOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden border border-slate-200 relative">
            <button
              onClick={() => setIsLookupOpen(false)}
              className="absolute top-4 right-4 z-[110] p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
              title="Close"
            >
              <X size={16} className="text-slate-600" />
            </button>
            <MemberLookup
              isModal={true}
              onSelect={(member) => {
                handleMemberSelect(member);
                setIsLookupOpen(false);
              }}
              onClose={() => setIsLookupOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChangeLoanSuretyForm;
