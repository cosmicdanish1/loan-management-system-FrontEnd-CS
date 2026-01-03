// components/LoanSanctionForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Button,
    Row,
    Col
} from 'antd';
import {
    BadgeCheck,
    CheckCircle,
    X,
    ShieldCheck,
    Building2,
    Calendar,
    CreditCard,
    User,
    Wallet,
    Briefcase,
    FileText,
    BadgePercent,
    TrendingUp,
    Scale,
    Users
} from 'lucide-react';
import { motion } from 'framer-motion';
import { LoanSanctionHookReturn } from '../interface/LoanSanctionInterfaces';
import dayjs from 'dayjs';

const { Option } = Select;

const LoanSanctionForm: React.FC<LoanSanctionHookReturn> = ({
    loanCases,
    selectedLoanCase,
    isLoadingCases,
    isLoadingDetails,
    isSaving,
    loanDetails,
    sanctionDetails,
    handleLoanCaseChange,
    updateSanctionField,
    handleSanctionSave,
    formatCurrency,
    handleExit,
}) => {
    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#16a34a', // Green primary for Sanction (Approval)
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-green-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-emerald-600 p-1.5 rounded-lg text-white shadow-lg shadow-emerald-600/20">
                            <BadgeCheck size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Loan Sanction Console</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-emerald-400" /> Executive Authority
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="px-3 py-1 bg-white/5 rounded-lg text-[9px] font-bold text-slate-400 border border-white/5 hidden md:block">
                            {loanCases.length} PENDING APPLICATIONS
                        </div>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleSanctionSave} disabled={!selectedLoanCase || isSaving} className="h-7 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-emerald-600/20">
                            <CheckCircle size={12} /> {isSaving ? 'Processing...' : 'Authorize Sanction'}
                        </button>
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Close
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3 pb-4">

                        {/* Case Selection Panel */}
                        <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-emerald-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Application Queue</span>
                            </div>
                            <div className="p-3">
                                <Select
                                    showSearch
                                    value={selectedLoanCase}
                                    onChange={handleLoanCaseChange}
                                    loading={isLoadingCases}
                                    className="w-full h-9 custom-select-premium"
                                    placeholder="Select a loan case for review..."
                                    optionFilterProp="children"
                                >
                                    {loanCases.map(loan => (
                                        <Option key={loan.loanCaseNo} value={loan.loanCaseNo}>
                                            {loan.loanCaseNo} - {loan.memberName} ({loan.loanType}) | {formatCurrency(loan.appliedAmount)}
                                        </Option>
                                    ))}
                                </Select>
                            </div>
                        </motion.div>

                        {selectedLoanCase && (
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                                {/* Left Column: Loan Details (Read-only) */}
                                <motion.div
                                    initial={{ opacity: 0, x: -5 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="lg:col-span-8 space-y-3"
                                >
                                    {/* Applicant Identity */}
                                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                                        <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <User size={12} className="text-indigo-600" />
                                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Applicant Profile</span>
                                            </div>
                                            <div className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded text-[9px] font-bold text-indigo-700 tracking-wide">
                                                {loanDetails.loanType}
                                            </div>
                                        </div>

                                        <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-6">
                                            <div className="space-y-1">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Member ID</span>
                                                <div className="text-xs font-bold text-slate-700">{loanDetails.memberNo}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Full Name</span>
                                                <div className="text-xs font-bold text-slate-800">{loanDetails.memberName}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Office / Dept</span>
                                                <div className="text-xs font-bold text-slate-600 truncate">{loanDetails.officeNo} - {loanDetails.officeName}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Applied Amount</span>
                                                <div className="text-sm font-black text-emerald-600">{formatCurrency(loanDetails.appliedAmount)}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Basic Pay</span>
                                                <div className="text-xs font-bold text-slate-600">{formatCurrency(loanDetails.basicPay)}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Existing Balance</span>
                                                <div className="text-xs font-bold text-rose-600">{formatCurrency(loanDetails.currentBalance)}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Surety Matrix */}
                                    {(loanDetails.surety1Gr || loanDetails.surety2Gr) && (
                                        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                                <Users size={12} className="text-orange-600" />
                                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Surety Obligations</span>
                                            </div>
                                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {loanDetails.surety1Gr && (
                                                    <div className="p-3 bg-orange-50/50 rounded-lg border border-orange-100 flex flex-col gap-1">
                                                        <div className="flex justify-between items-start">
                                                            <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest">Surety 01</span>
                                                            <span className="text-[10px] font-mono font-bold text-orange-700">{loanDetails.surety1Gr}</span>
                                                        </div>
                                                        <div className="text-xs font-bold text-slate-700 truncate">{loanDetails.surety1Name}</div>
                                                        <div className="text-[10px] text-slate-500 truncate">{loanDetails.surety1Office}</div>
                                                    </div>
                                                )}
                                                {loanDetails.surety2Gr && (
                                                    <div className="p-3 bg-orange-50/50 rounded-lg border border-orange-100 flex flex-col gap-1">
                                                        <div className="flex justify-between items-start">
                                                            <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest">Surety 02</span>
                                                            <span className="text-[10px] font-mono font-bold text-orange-700">{loanDetails.surety2Gr}</span>
                                                        </div>
                                                        <div className="text-xs font-bold text-slate-700 truncate">{loanDetails.surety2Name}</div>
                                                        <div className="text-[10px] text-slate-500 truncate">{loanDetails.surety2Office}</div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>

                                {/* Right Column: Sanction Controls */}
                                <motion.div
                                    initial={{ opacity: 0, x: 5 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="lg:col-span-4"
                                >
                                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden h-full flex flex-col">
                                        <div className="bg-emerald-600 px-4 py-2 border-b border-emerald-700 flex items-center gap-2 shrink-0">
                                            <Scale size={14} className="text-emerald-100" />
                                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Approval Parameters</span>
                                        </div>

                                        <div className="p-4 flex-1 space-y-5">
                                            {/* Amount */}
                                            <div className="space-y-1">
                                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Sanction Amount</label>
                                                <div className="relative">
                                                    <Input
                                                        value={sanctionDetails.sanctionedAmount}
                                                        onChange={(e) => updateSanctionField('sanctionedAmount', e.target.value)}
                                                        className="h-10 text-xl font-black text-emerald-600 border-emerald-200 bg-emerald-50/30 focus:bg-white"
                                                    />
                                                    <span className="absolute right-3 top-2.5 text-xs font-bold text-emerald-300">INR</span>
                                                </div>
                                            </div>

                                            {/* Terms */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Installments</label>
                                                    <Input
                                                        value={sanctionDetails.noOfInstallments}
                                                        onChange={(e) => updateSanctionField('noOfInstallments', e.target.value)}
                                                        className="h-8 font-bold text-slate-700"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Rate %</label>
                                                    <Input
                                                        value={sanctionDetails.rate}
                                                        onChange={(e) => updateSanctionField('rate', e.target.value)}
                                                        className="h-8 font-bold text-slate-700"
                                                        suffix={<span className="text-[10px] text-slate-400">%</span>}
                                                    />
                                                </div>
                                            </div>

                                            {/* Dates & Penalty */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Sanction Date</label>
                                                    <Input
                                                        value={sanctionDetails.sanctionDate}
                                                        onChange={(e) => updateSanctionField('sanctionDate', e.target.value)}
                                                        className="h-8 font-bold text-slate-700"
                                                        placeholder="DD-MM-YYYY"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Penalty %</label>
                                                    <Input
                                                        value={sanctionDetails.penalRate}
                                                        onChange={(e) => updateSanctionField('penalRate', e.target.value)}
                                                        className="h-8 font-bold text-rose-600"
                                                        suffix={<span className="text-[10px] text-slate-400">%</span>}
                                                    />
                                                </div>
                                            </div>

                                            {/* Summary Box */}
                                            <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-50 rounded-lg p-3 space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[9px] font-bold text-slate-500 uppercase">Monthly EMI</span>
                                                    <span className="text-sm font-black text-slate-800">{formatCurrency(sanctionDetails.installmentAmount)}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[9px] font-bold text-slate-500 uppercase">Total Interest</span>
                                                    <span className="text-sm font-black text-emerald-600">{sanctionDetails.interestAmount ? formatCurrency(sanctionDetails.interestAmount) : '-'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>
                        )}

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Credit Approval Dept</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Auth Level: EXECUTIVE
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Secure Transaction
                    </div>
                </div>

            </div>

            <style>{`
        .custom-select-premium .ant-select-selector {
           background-color: #f8fafc !important;
           border: 1px solid #f1f5f9 !important;
           height: 36px !important;
           padding: 0 12px !important;
           display: flex !important;
           align-items: center !important;
           border-radius: 8px !important;
           font-weight: 700 !important;
           font-size: 11px !important;
           color: #334155 !important;
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }

        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
          border-color: #16a34a !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default LoanSanctionForm;
