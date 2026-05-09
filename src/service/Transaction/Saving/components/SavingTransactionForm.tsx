// components/SavingTransactionForm.tsx

import React from 'react';
import { ConfigProvider, Input, Select, DatePicker, Modal } from 'antd';
import {
    PiggyBank, RotateCcw, Save, X, ShieldCheck, Building2,
    Users, ArrowDownCircle, ArrowUpCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SavingTransactionHookReturn } from '../interface/SavingTransactionInterfaces';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import MemberLookupInput from '../../../../../components/shared/MemberLookup/MemberLookupInput';

const { Option } = Select;
const { TextArea } = Input;

const SavingTransactionForm: React.FC<SavingTransactionHookReturn> = ({
    formData,
    isLoading,
    lastSaved,
    updateField,
    handleMemberSelect,
    handleSave,
    handleReset,
    handleExit,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);
    const [showLookup, setShowLookup] = useState(false);

    const labelCls = "text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1";
    const inputCls = "h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white";

    const onMemberSelected = (member: any) => {
        const memberNo = String(member.memberNo || member.mbno || '');
        const memberName = member.memberName || member.fullname || '';
        handleMemberSelect(memberNo, { memberNo, memberName });
        setShowLookup(false);
    };

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <PiggyBank size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Saving [Receipt — Payment]</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> CINH (A1001) → ledger
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} disabled={isLoading}
                            className={`h-7 px-4 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest shadow-lg ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            style={{ backgroundColor: themeState.accentColor }}>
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
                    <div className="max-w-3xl mx-auto space-y-3 pb-4">

                        {/* Success banner */}
                        {lastSaved && (
                            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                                className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                    <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600 shrink-0"><Save size={16} /></div>
                                    <div>
                                        <div className="text-[10px] font-black text-emerald-700 uppercase tracking-widest mb-1">
                                            {lastSaved.type === 'deposit' ? 'Receipt' : 'Payment'} Saved Successfully
                                        </div>
                                        <div className="grid grid-cols-3 gap-x-6 gap-y-1 mt-2">
                                            <div><div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Voucher No</div><div className="text-[13px] font-black text-emerald-800">{lastSaved.voucherNo}</div></div>
                                            <div><div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Amount</div><div className="text-[13px] font-black text-emerald-800">₹{lastSaved.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div></div>
                                            {lastSaved.memberNo !== '0' && lastSaved.memberNo && (
                                                <div><div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Member</div><div className="text-[11px] font-bold text-emerald-800">{lastSaved.memberNo}</div></div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <button onClick={handleReset} className="text-[9px] font-black text-emerald-600 hover:text-emerald-800 uppercase tracking-widest flex items-center gap-1 shrink-0 ml-4">
                                    <RotateCcw size={11} /> New Entry
                                </button>
                            </motion.div>
                        )}

                        {/* Transaction Type + Voucher No + Date */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                {/* Receipt / Payment */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Transaction Type</label>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => updateField('transactionType', 'deposit')}
                                            className={`flex-1 h-8 rounded-lg text-[10px] font-black flex items-center justify-center gap-1.5 transition-all border ${formData.transactionType === 'deposit' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-emerald-300'}`}
                                        >
                                            <ArrowDownCircle size={12} /> Receipt
                                        </button>
                                        <button
                                            onClick={() => updateField('transactionType', 'withdrawal')}
                                            className={`flex-1 h-8 rounded-lg text-[10px] font-black flex items-center justify-center gap-1.5 transition-all border ${formData.transactionType === 'withdrawal' ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-rose-300'}`}
                                        >
                                            <ArrowUpCircle size={12} /> Payment
                                        </button>
                                    </div>
                                </div>

                                {/* Voucher No */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Voucher No <span className="normal-case font-normal text-slate-300">(auto)</span></label>
                                    <Input value={formData.voucherNo}
                                        onChange={e => updateField('voucherNo', e.target.value)}
                                        placeholder="Auto-generated..."
                                        className={inputCls} />
                                </div>

                                {/* Trans Date */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Trans Date</label>
                                    <DatePicker
                                        value={formData.transactionDate ? dayjs(formData.transactionDate) : null}
                                        onChange={d => updateField('transactionDate', d)}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        format="DD-MMM-YYYY"
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Member (optional) + Amount + Mode */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                                {/* Member No (optional) */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Member No <span className="normal-case font-normal text-slate-400">(optional)</span></label>
                                    <div className="flex gap-1.5">
                                        <div className="relative flex-1 group">
                                            <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input value={formData.memberNo}
                                                onChange={e => updateField('memberNo', e.target.value)}
                                                placeholder="0 (general)"
                                                className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white" />
                                        </div>
                                        <button onClick={() => setShowLookup(true)}
                                            className="h-8 w-8 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0">
                                            <Search size={14} />
                                        </button>
                                    </div>
                                    {formData.memberName && (
                                        <div className="flex items-center gap-1 mt-0.5">
                                            <Users size={10} className="text-indigo-400" />
                                            <span className="text-[11px] font-black text-indigo-700">{formData.memberName}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Amount */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Amount (₹)</label>
                                    <Input type="number" value={formData.amount}
                                        onChange={e => updateField('amount', e.target.value)}
                                        placeholder="0.00"
                                        className={`h-8 rounded-lg text-[11px] font-black text-right pr-3 focus:bg-white ${formData.transactionType === 'deposit' ? 'bg-emerald-50/20 border-emerald-100 text-emerald-700' : 'bg-rose-50/20 border-rose-100 text-rose-700'}`} />
                                </div>

                                {/* Mode of Payment */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Mode of Payment</label>
                                    <Select value={formData.paymentMode} onChange={v => updateField('paymentMode', v)}
                                        className="w-full h-8 sv-select">
                                        <Option value="cash">Cash (C)</Option>
                                        <Option value="cheque">Cheque (Q)</Option>
                                        <Option value="transfer">Transfer (B)</Option>
                                    </Select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Narration */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100">
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Narration <span className="text-rose-500">*</span></span>
                            </div>
                            <div className="p-2">
                                <TextArea value={formData.narration}
                                    onChange={e => updateField('narration', e.target.value)}
                                    placeholder="Enter narration (e.g. AMT PAID GANESH TREA STALL)..."
                                    rows={3}
                                    className="bg-white border-none text-[11px] font-bold resize-none focus:shadow-none" />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">
                            {formData.transactionType === 'deposit' ? 'Cash Receipt' : 'Cash Payment'}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <ShieldCheck size={12} />
                        <span className="text-[8px] font-black uppercase tracking-widest">CINH A1001 → ledger</span>
                    </div>
                </div>

            </div>

            {/* Member Lookup Modal */}
            <Modal open={showLookup} onCancel={() => setShowLookup(false)} footer={null}
                width={900} centered styles={{ body: { padding: 0 } }} destroyOnClose>
                <MemberLookup isModal={true} onSelect={onMemberSelected} onClose={() => setShowLookup(false)} />
            </Modal>

            <style>{`
        .sv-select .ant-select-selector {
          background-color: #f8fafc !important; border: 1px solid #f1f5f9 !important;
          height: 32px !important; display: flex !important; align-items: center !important;
          border-radius: 8px !important; font-weight: 700 !important; font-size: 11px !important; color: #334155 !important;
        }
        .sv-select.ant-select-focused .ant-select-selector { background-color: white !important; border-color: #6366f1 !important; box-shadow: none !important; }
        .ant-input:focus, .ant-picker-focused { box-shadow: none !important; }
        .ant-picker { box-shadow: inset 0 2px 4px 0 rgba(0,0,0,0.05) !important; }
        input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>
        </ConfigProvider>
    );
};

export default SavingTransactionForm;
