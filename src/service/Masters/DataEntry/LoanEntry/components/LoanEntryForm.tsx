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

    const labelCls = "text-[7px] font-black text-slate-600 uppercase tracking-wider ml-0.5";
    const inputCls = "h-6 bg-white border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-slate-400";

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
        <div className="space-y-0.5">
            <label className={labelCls}>{label}</label>
            <div className="flex gap-1">
                <div className="relative flex-1 group">
                    <Hash size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                    <Input
                        value={valueNo}
                        onChange={e => onNoChange(e.target.value)}
                        placeholder="Member no..."
                        className="h-6 pl-7 bg-white border-2 border-slate-300 rounded text-[9px] font-mono font-black text-slate-900 focus:bg-white focus:border-slate-400"
                    />
                </div>
                <button
                    onClick={onSearch}
                    className="h-6 w-6 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded flex items-center justify-center text-slate-600 transition-all active:scale-90 flex-shrink-0"
                    title="Search member"
                >
                    <Search size={11} />
                </button>
            </div>
            {valueName && (
                <div className="flex items-center gap-1 mt-0.5">
                    <Users size={9} className="text-slate-600" />
                    <span className="text-[9px] font-black text-slate-900">{valueName}</span>
                </div>
            )}
        </div>
    );

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Ultra-Compact Header */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-1.5">
                        <div className="p-1 rounded text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <CircleDollarSign size={12} />
                        </div>
                        <div>
                            <h1 className="text-[9px] font-black text-white tracking-tight leading-none uppercase">Loan Entry</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-slate-400 uppercase tracking-wider leading-none">
                                <ShieldCheck size={7} className="text-indigo-400" /> Writes to loan_master + suretymaster
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <button onClick={handleClear} className="h-5 px-2 bg-white/5 hover:bg-white/10 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wider">
                            <RotateCcw size={10} /> Clear
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className={`h-5 px-2.5 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wider shadow-lg ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            style={{ backgroundColor: themeState.accentColor }}
                        >
                            {isLoading ? <RotateCcw size={10} className="animate-spin" /> : <Save size={10} />}
                            {isLoading ? 'Saving...' : 'Save'}
                        </button>
                        <div className="h-3 w-px bg-slate-700 mx-0.5" />
                        <button onClick={handleExit} className="h-5 px-2 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wider">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Ultra-Compact Workspace */}
                <div className="flex-1 overflow-auto p-1.5 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-1.5 pb-2">

                        {/* Ultra-Compact Member + Loan Type */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border-2 border-slate-200 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1.5">
                                <CircleDollarSign size={11} className="text-slate-600" />
                                <span className="text-[7px] font-black text-slate-700 uppercase tracking-wider">Loan</span>
                            </div>
                            <div className="p-1.5 grid grid-cols-1 md:grid-cols-2 gap-1.5">
                                <MemberField
                                    label="Member No"
                                    valueNo={formData.memberNo}
                                    valueName={formData.memberName}
                                    onNoChange={v => updateField('memberNo', v)}
                                    onSearch={() => setLookupTarget('member')}
                                />
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Loan Type</label>
                                    <Select
                                        value={formData.loanType || undefined}
                                        onChange={v => updateField('loanType', v)}
                                        className="w-full h-6 loan-select"
                                        placeholder="Select loan type"
                                    >
                                        {LOAN_TYPES.map(t => (
                                            <Option key={t.id} value={t.id}>{t.label}</Option>
                                        ))}
                                    </Select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Ultra-Compact Loan Details with Scroll */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border-2 border-slate-200 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1.5">
                                <CircleDollarSign size={11} className="text-slate-600" />
                                <span className="text-[7px] font-black text-slate-700 uppercase tracking-wider">Loan Details</span>
                            </div>
                            <div className="p-1.5 max-h-[280px] overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-400 scrollbar-track-slate-100">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
                                    <div className="space-y-0.5">
                                        <label className={labelCls}>Loan Amount (₹)</label>
                                        <Input type="number" value={formData.loanAmount}
                                            onChange={e => updateField('loanAmount', e.target.value)}
                                            className={`${inputCls} text-right pr-2 text-slate-900`}
                                            placeholder="0.00" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className={labelCls}>Interest Rate (%)</label>
                                        <Input type="number" value={formData.rate}
                                            onChange={e => updateField('rate', e.target.value)}
                                            className={`${inputCls} text-center`} placeholder="12.00" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className={labelCls}>No. of Installments</label>
                                        <Input type="number" value={formData.noOfInstal}
                                            onChange={e => updateField('noOfInstal', e.target.value)}
                                            className={`${inputCls} text-center`} placeholder="60" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className={labelCls}>Installment Amount (₹)</label>
                                        <Input type="number" value={formData.instalAmt}
                                            onChange={e => updateField('instalAmt', e.target.value)}
                                            className={`${inputCls} text-right pr-2 text-slate-900`}
                                            placeholder="0.00" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className={labelCls}>Payment Date</label>
                                        <DatePicker
                                            value={formData.paymentDate ? dayjs(formData.paymentDate) : null}
                                            onChange={d => updateField('paymentDate', d ? d.format('YYYY-MM-DD') : '')}
                                            className="w-full h-6 bg-white border-2 border-slate-300 rounded text-[9px] font-black loan-datepicker"
                                            format="DD-MMM-YYYY"
                                        />
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className={labelCls}>Penal Rate (%)</label>
                                        <Input type="number" value={formData.penalRate}
                                            onChange={e => updateField('penalRate', e.target.value)}
                                            className={`${inputCls} text-center`} placeholder="2.00" />
                                    </div>
                                    <div className="md:col-span-3 space-y-0.5">
                                        <label className={labelCls}>Purpose</label>
                                        <TextArea value={formData.purpose}
                                            onChange={e => updateField('purpose', e.target.value)}
                                            placeholder="Enter loan purpose..."
                                            rows={2}
                                            className="bg-white border-2 border-slate-300 rounded text-[9px] font-black resize-none focus:bg-white focus:border-slate-400" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Ultra-Compact Guarantors */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white border-2 border-slate-200 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1.5">
                                <Users size={11} className="text-slate-600" />
                                <span className="text-[7px] font-black text-slate-700 uppercase tracking-wider">Guarantors (Surety)</span>
                            </div>
                            <div className="p-1.5 grid grid-cols-1 md:grid-cols-2 gap-1.5">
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

                {/* Ultra-Compact Footer */}
                <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-2">
                        <Building2 size={9} className="text-slate-400" />
                        <span className="text-[8px] font-black text-slate-800 uppercase tracking-tight">
                            {LOAN_TYPES.find(t => t.id === formData.loanType)?.label || 'Loan Entry'}
                        </span>
                        {formData.memberName && (
                            <>
                                <div className="w-px h-2.5 bg-slate-200" />
                                <span className="text-[6px] font-black text-slate-400">{formData.memberName}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1 text-slate-600">
                        <ShieldCheck size={9} />
                        <span className="text-[6px] font-black uppercase tracking-wider">loan_master</span>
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
          background-color: white !important;
          border: 2px solid #cbd5e1 !important;
          height: 24px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 6px !important;
          font-weight: 900 !important;
          font-size: 9px !important;
          color: #0f172a !important;
        }
        .loan-select.ant-select-focused .ant-select-selector {
          background-color: white !important;
          border-color: #94a3b8 !important;
          box-shadow: none !important;
        }
        .loan-datepicker .ant-picker-input > input {
          font-weight: 900 !important;
          font-size: 9px !important;
          color: #0f172a !important;
        }
        .ant-input:focus, .ant-picker-focused { 
          box-shadow: none !important;
          outline: none !important;
        }
        .ant-input::placeholder, .ant-picker-input > input::placeholder {
          color: #cbd5e1 !important;
          font-size: 8px !important;
        }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
        
        /* Custom Scrollbar */
        .scrollbar-thin::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #818cf8;
          border-radius: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #6366f1;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default LoanEntryForm;
