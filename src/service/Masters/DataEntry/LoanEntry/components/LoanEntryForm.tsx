// components/LoanEntryForm.tsx

import React, { useState } from 'react';
import { ConfigProvider, Input, DatePicker, Select, Modal } from 'antd';
import {
    CircleDollarSign, Save, RotateCcw, X, ShieldCheck,
    Building2, Hash, Users, Search, TrendingDown,
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import { LoanEntryHookReturn } from '../interface/LoanEntryInterfaces';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;
const { TextArea } = Input;

const LOAN_TYPES = [
    { id: 'ALN', label: 'Advance Loan (ALN)', code: 'A1047' },
    { id: 'RLN', label: 'Regular Loan (RLN)', code: 'A1002' },
    { id: 'ELN', label: 'Emergency Loan (ELN)', code: 'A1047' },
];

type LookupTarget = 'member' | 'g1' | 'g2' | null;

const LoanEntryForm: React.FC<LoanEntryHookReturn> = ({
    formData, updateField,
    handleMemberSelect, handleG1Select, handleG2Select,
    handleSave, handleClear, handleExit,
    isLoading,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);
    const [lookupTarget, setLookupTarget] = useState<LookupTarget>(null);

    const labelCls = "text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1";
    const inputCls = "h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white";

    const onMemberSelected = (member: any) => {
        const memberNo = String(member.memberNo || member.mbno || '');
        const memberName = member.memberName || member.fullname || '';
        const data = { memberNo, memberName };
        if (lookupTarget === 'member') handleMemberSelect(memberNo, data);
        else if (lookupTarget === 'g1') handleG1Select(memberNo, data);
        else if (lookupTarget === 'g2') handleG2Select(memberNo, data);
        setLookupTarget(null);
    };

    const MemberField = ({
        label, valueNo, valueName, onNoChange, onSearch
    }: {
        label: string;
        valueNo: string;
        valueName: string;
        onNoChange: (v: string) => void;
        onSearch: () => void;
    }) => (
        <div className="space-y-1">
            <label className={labelCls}>{label}</label>
            <div className="flex gap-1.5">
                <div className="relative flex-1 group">
                    <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                    <Input
                        value={valueNo}
                        onChange={e => onNoChange(e.target.value)}
                        placeholder="Member no..."
                        className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white"
                    />
                </div>
                <button
                    onClick={onSearch}
                    className="h-8 w-8 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0"
                    title="Search member"
                >
                    <Search size={14} />
                </button>
            </div>
            {valueName && (
                <div className="flex items-center gap-1 mt-0.5">
                    <Users size={10} className="text-indigo-400" />
                    <span className="text-[11px] font-black text-indigo-700">{valueName}</span>
                </div>
            )}
        </div>
    );

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <CircleDollarSign size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Loan Entry</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Writes to loan_master + suretymaster
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleClear} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Clear
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className={`h-7 px-4 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest shadow-lg ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            style={{ backgroundColor: themeState.accentColor }}
                        >
                            {isLoading ? <RotateCcw size={12} className="animate-spin" /> : <Save size={12} />}
                            {isLoading ? 'Saving...' : 'Save'}
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-3 pb-4">

                        {/* Member + Loan Type */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row">
                            <div className="md:w-[12%] bg-slate-900 p-4 text-white flex flex-col justify-center items-start relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none"><TrendingDown size={80} strokeWidth={1} /></div>
                                <div className="bg-indigo-500/10 w-fit p-2 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400 relative z-10">
                                    <CircleDollarSign size={16} />
                                </div>
                                <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.2em] relative z-10">Loan</span>
                            </div>
                            <div className="flex-1 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                                <MemberField
                                    label="Member No"
                                    valueNo={formData.memberNo}
                                    valueName={formData.memberName}
                                    onNoChange={v => updateField('memberNo', v)}
                                    onSearch={() => setLookupTarget('member')}
                                />
                                <div className="space-y-1">
                                    <label className={labelCls}>Loan Type</label>
                                    <Select
                                        value={formData.loanType || undefined}
                                        onChange={v => updateField('loanType', v)}
                                        className="w-full h-8 loan-select"
                                        placeholder="Select loan type"
                                    >
                                        {LOAN_TYPES.map(t => (
                                            <Option key={t.id} value={t.id}>{t.label}</Option>
                                        ))}
                                    </Select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Loan Details */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <CircleDollarSign size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Loan Details</span>
                            </div>
                            <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div className="space-y-1">
                                    <label className={labelCls}>Loan Amount (₹)</label>
                                    <Input type="number" value={formData.loanAmount}
                                        onChange={e => updateField('loanAmount', e.target.value)}
                                        className={`${inputCls} text-right pr-3 text-indigo-700 bg-indigo-50/20 border-indigo-100`}
                                        placeholder="0.00" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Interest Rate (%)</label>
                                    <Input type="number" value={formData.rate}
                                        onChange={e => updateField('rate', e.target.value)}
                                        className={`${inputCls} text-center`} placeholder="12.00" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>No. of Installments</label>
                                    <Input type="number" value={formData.noOfInstal}
                                        onChange={e => updateField('noOfInstal', e.target.value)}
                                        className={`${inputCls} text-center`} placeholder="60" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Installment Amount (₹)</label>
                                    <Input type="number" value={formData.instalAmt}
                                        onChange={e => updateField('instalAmt', e.target.value)}
                                        className={`${inputCls} text-right pr-3 text-emerald-700 bg-emerald-50/20 border-emerald-100`}
                                        placeholder="0.00" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Payment Date</label>
                                    <DatePicker
                                        value={formData.paymentDate ? dayjs(formData.paymentDate) : null}
                                        onChange={d => updateField('paymentDate', d ? d.format('YYYY-MM-DD') : '')}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        format="DD-MMM-YYYY"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Penal Rate (%)</label>
                                    <Input type="number" value={formData.penalRate}
                                        onChange={e => updateField('penalRate', e.target.value)}
                                        className={`${inputCls} text-center`} placeholder="2.00" />
                                </div>
                                <div className="md:col-span-3 space-y-1">
                                    <label className={labelCls}>Purpose</label>
                                    <TextArea value={formData.purpose}
                                        onChange={e => updateField('purpose', e.target.value)}
                                        placeholder="Enter loan purpose..."
                                        rows={2}
                                        className="bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold resize-none focus:bg-white" />
                                </div>
                            </div>
                        </motion.div>

                        {/* Guarantors */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Users size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Guarantors (Surety)</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <MemberField
                                    label="Guarantor 1 (G1)"
                                    valueNo={formData.g1MbNo}
                                    valueName={formData.g1Name}
                                    onNoChange={v => updateField('g1MbNo', v)}
                                    onSearch={() => setLookupTarget('g1')}
                                />
                                <MemberField
                                    label="Guarantor 2 (G2)"
                                    valueNo={formData.g2MbNo}
                                    valueName={formData.g2Name}
                                    onNoChange={v => updateField('g2MbNo', v)}
                                    onSearch={() => setLookupTarget('g2')}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">
                            {LOAN_TYPES.find(t => t.id === formData.loanType)?.label || 'Loan Entry'}
                        </span>
                        {formData.memberName && (
                            <>
                                <div className="w-px h-3 bg-slate-200" />
                                <span className="text-[8px] font-bold text-slate-400">{formData.memberName}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <ShieldCheck size={12} />
                        <span className="text-[8px] font-black uppercase tracking-widest">loan_master</span>
                    </div>
                </div>

            </div>

            {/* Member Lookup Modal */}
            <Modal
                open={lookupTarget !== null}
                onCancel={() => setLookupTarget(null)}
                footer={null}
                width={900}
                centered
                styles={{ body: { padding: 0 } }}
                destroyOnClose
            >
                <MemberLookup
                    isModal={true}
                    onSelect={onMemberSelected}
                    onClose={() => setLookupTarget(null)}
                />
            </Modal>

            <style>{`
        .loan-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          height: 32px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 8px !important;
          font-weight: 700 !important;
          font-size: 11px !important;
          color: #334155 !important;
          box-shadow: inset 0 2px 4px 0 rgba(0,0,0,0.05) !important;
        }
        .loan-select.ant-select-focused .ant-select-selector {
          background-color: white !important;
          border-color: #6366f1 !important;
          box-shadow: none !important;
        }
        .ant-input:focus, .ant-picker-focused { box-shadow: none !important; }
        .ant-picker { box-shadow: inset 0 2px 4px 0 rgba(0,0,0,0.05) !important; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>
        </ConfigProvider>
    );
};

export default LoanEntryForm;
