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

    const labelCls = "text-[7px] font-black text-slate-600 uppercase tracking-wider ml-0.5";
    const inputCls = "h-6 bg-white border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-slate-400";

    const onMemberSelected = (member: any) => {
        const memberNo = member.memberNo || member.mbno || '';
        const memberName = member.memberName || member.fullname || '';
        handleMemberSelect(String(memberNo), { memberNo: String(memberNo), memberName });
        setShowMemberLookup(false);
    };

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Ultra-Compact Header */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5">
                            <div className="p-1 rounded text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                                <Database size={12} />
                            </div>
                            <div>
                                <h1 className="text-[9px] font-black text-white tracking-tight leading-none uppercase">FD / RD / SB Entry</h1>
                                <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-slate-400 uppercase tracking-wider leading-none">
                                    <ShieldCheck size={7} className="text-indigo-400" /> Writes to ledger
                                </div>
                            </div>
                        </div>

                        {/* Entry type tabs */}
                        <div className="flex bg-white/5 p-0.5 rounded border border-white/5 ml-1">
                            {ENTRY_TYPES.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => updateField('entryType', tab.id)}
                                    className={`relative px-2 h-5 flex items-center text-[7px] font-black uppercase tracking-wider transition-colors duration-200 z-10 rounded ${formData.entryType === tab.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
                                >
                                    {tab.label}
                                    {formData.entryType === tab.id && (
                                        <motion.div
                                            layoutId="activeTab"
                                            className="absolute inset-0 rounded -z-10 shadow-lg"
                                            style={{ backgroundColor: themeState.accentColor }}
                                            transition={{ type: 'spring', bounce: 0.2, duration: 0.3 }}
                                        />
                                    )}
                                </button>
                            ))}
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
                    <div className="max-w-4xl mx-auto space-y-1.5 pb-2">

                        {/* Ultra-Compact Member Card */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border-2 border-slate-200 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1.5">
                                <Database size={11} className="text-slate-600" />
                                <span className="text-[7px] font-black text-slate-700 uppercase tracking-wider">Entry</span>
                            </div>
                            <div className="p-1.5">
                                {/* Member lookup */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Member No</label>
                                    <div className="flex gap-1">
                                        <div className="relative flex-1 group">
                                            <Hash size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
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
                                                className="h-6 pl-7 bg-white border-2 border-slate-300 rounded text-[9px] font-mono font-black text-slate-900 focus:bg-white focus:border-slate-400"
                                            />
                                        </div>
                                        <button
                                            onClick={() => setShowMemberLookup(true)}
                                            className="h-6 w-6 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded flex items-center justify-center text-slate-600 transition-all active:scale-90 flex-shrink-0"
                                            title="Search member"
                                        >
                                            <Search size={11} />
                                        </button>
                                    </div>
                                    {formData.memberName && (
                                        <div className="flex items-center gap-1 mt-0.5">
                                            <Users size={9} className="text-slate-600" />
                                            <span className="text-[9px] font-black text-slate-900">{formData.memberName}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>

                        {/* Ultra-Compact Transaction Details */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border-2 border-slate-200 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1.5">
                                <Database size={11} className="text-slate-600" />
                                <span className="text-[7px] font-black text-slate-700 uppercase tracking-wider">Transaction Details</span>
                            </div>
                            <div className="p-1.5 grid grid-cols-2 md:grid-cols-3 gap-1.5">

                                {/* Trans Date */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Transaction Date</label>
                                    <DatePicker
                                        value={formData.transDate ? dayjs(formData.transDate) : null}
                                        onChange={d => updateField('transDate', d ? d.format('YYYY-MM-DD') : '')}
                                        className="w-full h-6 bg-white border-2 border-slate-300 rounded text-[9px] font-black fdrdsb-datepicker"
                                        format="DD-MMM-YYYY"
                                    />
                                </div>

                                {/* CR / DR */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Transaction Type</label>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => updateField('transType', 'CR')}
                                            className={`flex-1 h-6 rounded text-[8px] font-black flex items-center justify-center gap-1 transition-all border-2 ${formData.transType === 'CR' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'}`}
                                        >
                                            <ArrowDownCircle size={10} /> CR
                                        </button>
                                        <button
                                            onClick={() => updateField('transType', 'DR')}
                                            className={`flex-1 h-6 rounded text-[8px] font-black flex items-center justify-center gap-1 transition-all border-2 ${formData.transType === 'DR' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'}`}
                                        >
                                            <ArrowUpCircle size={10} /> DR
                                        </button>
                                    </div>
                                </div>

                                {/* Amount */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Amount (₹)</label>
                                    <Input
                                        type="number"
                                        value={formData.amount}
                                        onChange={e => updateField('amount', e.target.value)}
                                        placeholder="0.00"
                                        className={`${inputCls} text-right pr-2`}
                                    />
                                </div>

                                {/* Receipt / Voucher No */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Receipt / Voucher No</label>
                                    <Input
                                        value={formData.receiptVchrNo}
                                        onChange={e => updateField('receiptVchrNo', e.target.value)}
                                        placeholder="R001"
                                        className={inputCls}
                                    />
                                </div>

                                {/* Voucher Type */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Voucher Type</label>
                                    <Select
                                        value={formData.vchrType}
                                        onChange={v => updateField('vchrType', v)}
                                        className="w-full h-6 fdrdsb-select"
                                    >
                                        <Option value="R">Receipt (R)</Option>
                                        <Option value="P">Payment (P)</Option>
                                        <Option value="J">Journal (J)</Option>
                                        <Option value="C">Contra (C)</Option>
                                    </Select>
                                </div>

                                {/* Mode of Payment */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Mode of Payment</label>
                                    <Select
                                        value={formData.modeOfPay}
                                        onChange={v => updateField('modeOfPay', v)}
                                        className="w-full h-6 fdrdsb-select"
                                    >
                                        <Option value="C">Cash</Option>
                                        <Option value="Q">Cheque</Option>
                                        <Option value="T">Transfer</Option>
                                        <Option value="O">Online</Option>
                                    </Select>
                                </div>

                            </div>

                            {/* Narration */}
                            <div className="px-1.5 pb-1.5">
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Narration</label>
                                    <TextArea
                                        value={formData.narration}
                                        onChange={e => updateField('narration', e.target.value)}
                                        placeholder="Enter narration / remarks..."
                                        rows={2}
                                        className="bg-white border-2 border-slate-300 rounded text-[9px] font-black resize-none focus:bg-white focus:border-slate-400"
                                    />
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Ultra-Compact Footer */}
                <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-2">
                        <Building2 size={9} className="text-slate-400" />
                        <span className="text-[8px] font-black text-slate-800 uppercase tracking-tight">
                            {ENTRY_TYPES.find(t => t.id === formData.entryType)?.label || formData.entryType}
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
                        <span className="text-[6px] font-black uppercase tracking-wider">
                            {ENTRY_TYPES.find(t => t.id === formData.entryType)?.accType} / {ENTRY_TYPES.find(t => t.id === formData.entryType)?.code}
                        </span>
                    </div>
                </div>

            </div>

            <style>{`
        .fdrdsb-select .ant-select-selector {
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
        .fdrdsb-select.ant-select-focused .ant-select-selector {
          background-color: white !important;
          border-color: #94a3b8 !important;
          box-shadow: none !important;
        }
        .fdrdsb-datepicker .ant-picker-input > input {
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
