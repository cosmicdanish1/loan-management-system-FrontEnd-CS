// components/FdRdSbEntryForm.tsx

import React, { useState } from 'react';
import { ConfigProvider, Input, Select, DatePicker, Modal } from 'antd';
import {
    Database, Save, RotateCcw, X, ShieldCheck, Building2,
    Users, ArrowDownCircle, ArrowUpCircle, Search, Hash,
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import { FdRdSbEntryHookReturn } from '../interface/FdRdSbEntryInterfaces';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;
const { TextArea } = Input;

const ENTRY_TYPES = [
    { id: 'FD', label: 'Compulsory Deposit (CD)', accType: 'CD', code: 'L1004' },
    { id: 'RD', label: 'Monthly Deposit (MD)',    accType: 'MD', code: 'L1002' },
    { id: 'SB', label: 'Monthly Deposit 2 (MD1)', accType: 'MD1', code: 'L1045' },
];

const FdRdSbEntryForm: React.FC<FdRdSbEntryHookReturn> = ({
    formData,
    updateField,
    handleMemberSelect,
    handleSave,
    handleClear,
    handleExit,
    isLoading,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);
    const [showMemberLookup, setShowMemberLookup] = useState(false);

    const labelCls = "text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1";
    const inputCls = "h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white";

    const onMemberSelected = (member: any) => {
        const memberNo = member.memberNo || member.mbno || '';
        const memberName = member.memberName || member.fullname || '';
        handleMemberSelect(String(memberNo), { memberNo: String(memberNo), memberName });
        setShowMemberLookup(false);
    };

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2.5">
                            <div className="p-1.5 rounded-lg text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                                <Database size={16} />
                            </div>
                            <div>
                                <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">FD / RD / SB Entry</h1>
                                <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                    <ShieldCheck size={8} className="text-indigo-400" /> Writes to ledger
                                </div>
                            </div>
                        </div>

                        {/* Entry type tabs */}
                        <div className="flex bg-white/5 p-1 rounded-xl border border-white/5 ml-2">
                            {ENTRY_TYPES.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => updateField('entryType', tab.id)}
                                    className={`relative px-4 h-7 flex items-center text-[9px] font-black uppercase tracking-widest transition-colors duration-200 z-10 rounded-lg ${formData.entryType === tab.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
                                >
                                    {tab.label}
                                    {formData.entryType === tab.id && (
                                        <motion.div
                                            layoutId="activeTab"
                                            className="absolute inset-0 rounded-lg -z-10 shadow-lg"
                                            style={{ backgroundColor: themeState.accentColor }}
                                            transition={{ type: 'spring', bounce: 0.2, duration: 0.3 }}
                                        />
                                    )}
                                </button>
                            ))}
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
                    <div className="max-w-4xl mx-auto space-y-3 pb-4">

                        {/* Member + Account */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row">
                            <div className="md:w-[12%] bg-slate-900 p-4 text-white flex flex-col justify-center items-start relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none"><Users size={80} strokeWidth={1} /></div>
                                <div className="bg-indigo-500/10 w-fit p-2 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400 relative z-10">
                                    <Database size={16} />
                                </div>
                                <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.2em] relative z-10">Entry</span>
                            </div>
                            <div className="flex-1 p-4 grid grid-cols-1 gap-4 items-start">
                                {/* Member lookup */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Member No</label>
                                    <div className="flex gap-1.5">
                                        <div className="relative flex-1 group">
                                            <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.memberNo}
                                                onChange={e => {
                                                    updateField('memberNo', e.target.value);
                                                    updateField('memberName', '');
                                                    updateField('accounts', []);
                                                    updateField('accountNo', '');
                                                }}
                                                onPressEnter={() => {
                                                    if (formData.memberNo) {
                                                        handleMemberSelect(formData.memberNo);
                                                    }
                                                }}
                                                placeholder="Enter member no..."
                                                className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white"
                                            />
                                        </div>
                                        <button
                                            onClick={() => setShowMemberLookup(true)}
                                            className="h-8 w-8 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0"
                                            title="Search member"
                                        >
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
                            </div>
                        </motion.div>

                        {/* Transaction Details */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Database size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Transaction Details</span>
                            </div>
                            <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4">

                                {/* Trans Date */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Transaction Date</label>
                                    <DatePicker
                                        value={formData.transDate ? dayjs(formData.transDate) : null}
                                        onChange={d => updateField('transDate', d ? d.format('YYYY-MM-DD') : '')}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        format="DD-MMM-YYYY"
                                    />
                                </div>

                                {/* CR / DR */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Transaction Type</label>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => updateField('transType', 'CR')}
                                            className={`flex-1 h-8 rounded-lg text-[10px] font-black flex items-center justify-center gap-1.5 transition-all border ${formData.transType === 'CR' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-emerald-300'}`}
                                        >
                                            <ArrowDownCircle size={12} /> CR
                                        </button>
                                        <button
                                            onClick={() => updateField('transType', 'DR')}
                                            className={`flex-1 h-8 rounded-lg text-[10px] font-black flex items-center justify-center gap-1.5 transition-all border ${formData.transType === 'DR' ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-rose-300'}`}
                                        >
                                            <ArrowUpCircle size={12} /> DR
                                        </button>
                                    </div>
                                </div>

                                {/* Amount */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Amount (₹)</label>
                                    <Input
                                        type="number"
                                        value={formData.amount}
                                        onChange={e => updateField('amount', e.target.value)}
                                        placeholder="0.00"
                                        className={`${inputCls} text-right pr-3 ${formData.transType === 'CR' ? 'text-emerald-700 bg-emerald-50/30 border-emerald-100' : 'text-rose-700 bg-rose-50/30 border-rose-100'}`}
                                    />
                                </div>

                                {/* Receipt / Voucher No */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Receipt / Voucher No</label>
                                    <Input
                                        value={formData.receiptVchrNo}
                                        onChange={e => updateField('receiptVchrNo', e.target.value)}
                                        placeholder="R001"
                                        className={inputCls}
                                    />
                                </div>

                                {/* Voucher Type */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Voucher Type</label>
                                    <Select
                                        value={formData.vchrType}
                                        onChange={v => updateField('vchrType', v)}
                                        className="w-full h-8 fdrdsb-select"
                                    >
                                        <Option value="R">Receipt (R)</Option>
                                        <Option value="P">Payment (P)</Option>
                                        <Option value="J">Journal (J)</Option>
                                        <Option value="C">Contra (C)</Option>
                                    </Select>
                                </div>

                                {/* Mode of Payment */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Mode of Payment</label>
                                    <Select
                                        value={formData.modeOfPay}
                                        onChange={v => updateField('modeOfPay', v)}
                                        className="w-full h-8 fdrdsb-select"
                                    >
                                        <Option value="C">Cash</Option>
                                        <Option value="Q">Cheque</Option>
                                        <Option value="T">Transfer</Option>
                                        <Option value="O">Online</Option>
                                    </Select>
                                </div>

                            </div>

                            {/* Narration */}
                            <div className="px-4 pb-4">
                                <div className="space-y-1">
                                    <label className={labelCls}>Narration</label>
                                    <TextArea
                                        value={formData.narration}
                                        onChange={e => updateField('narration', e.target.value)}
                                        placeholder="Enter narration / remarks..."
                                        rows={2}
                                        className="bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold resize-none focus:bg-white"
                                    />
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">
                            {ENTRY_TYPES.find(t => t.id === formData.entryType)?.label || formData.entryType}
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
                        <span className="text-[8px] font-black uppercase tracking-widest">
                            {ENTRY_TYPES.find(t => t.id === formData.entryType)?.accType} / {ENTRY_TYPES.find(t => t.id === formData.entryType)?.code}
                        </span>
                    </div>
                </div>

            </div>

            <style>{`
        .fdrdsb-select .ant-select-selector {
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
        .fdrdsb-select.ant-select-focused .ant-select-selector {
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

            {/* Member Lookup Modal */}
            <Modal
                open={showMemberLookup}
                onCancel={() => setShowMemberLookup(false)}
                footer={null}
                width={900}
                centered
                styles={{ body: { padding: 0 } }}
                destroyOnClose
            >
                <MemberLookup
                    isModal={true}
                    onSelect={onMemberSelected}
                    onClose={() => setShowMemberLookup(false)}
                />
            </Modal>

        </ConfigProvider>
    );
};

export default FdRdSbEntryForm;
