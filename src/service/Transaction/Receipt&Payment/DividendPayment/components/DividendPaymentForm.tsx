// components/DividendPaymentForm.tsx

import React, { useState } from 'react';
import { ConfigProvider, Input, Select, Table, Radio, Modal } from 'antd';
import {
    Banknote, RotateCcw, Save, X, ShieldCheck, Building2,
    Hash, Users, Search,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { DividendPaymentHookReturn } from '../interface/DividendPaymentInterfaces';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;
const { TextArea } = Input;

const DividendPaymentForm: React.FC<DividendPaymentHookReturn> = ({
    formData,
    actualAmount,
    bankBalance,
    data,
    isLoading,
    showLookupModal,
    setShowLookupModal,
    updateField,
    handleSave,
    handleReset,
    handleExit,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);
    const labelCls = "text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1";
    const inputCls = "h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white";

    const columns = [
        {
            title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">WR No</span>,
            dataIndex: 'wrNo', key: 'wrNo',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-700">{text}</span>
        },
        {
            title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Balance</span>,
            dataIndex: 'balance', key: 'balance', align: 'right' as const,
            render: (v: number) => <span className="text-[10px] font-mono text-slate-600">{v.toFixed(2)}</span>
        },
        {
            title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rate</span>,
            dataIndex: 'rate', key: 'rate', align: 'right' as const,
            render: (v: number) => <span className="text-[10px] font-mono text-indigo-600">{v.toFixed(2)}%</span>
        },
        {
            title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Dividend</span>,
            dataIndex: 'dividend', key: 'dividend', align: 'right' as const,
            render: (v: number) => <span className="text-[10px] font-black text-emerald-600">{v.toFixed(2)}</span>
        },
    ];

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Banknote size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Dividend Payment</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> DR L1024 → ledger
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
                            {isLoading ? 'Processing...' : 'Disburse'}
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

                        {/* Member No + Trans Date + Sub Division */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                {/* Member No */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Member No <span className="text-rose-500">*</span></label>
                                    <div className="flex gap-1.5">
                                        <div className="relative flex-1 group">
                                            <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.memberNo}
                                                onChange={e => updateField('memberNo', e.target.value)}
                                                onKeyDown={e => { if (e.key === 'PageUp') { e.preventDefault(); setShowLookupModal(true); } }}
                                                placeholder="Enter member no..."
                                                className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white"
                                            />
                                        </div>
                                        <button onClick={() => setShowLookupModal(true)}
                                            className="h-8 w-8 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0">
                                            <Search size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Sub Division */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Sub Division <span className="text-rose-500">*</span></label>
                                    <Input value={formData.subDivision}
                                        onChange={e => updateField('subDivision', e.target.value)}
                                        placeholder="Sub Division..."
                                        className={inputCls} />
                                </div>

                                {/* Trans Date */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Trans Date</label>
                                    <div className="h-8 flex items-center px-3 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-black text-indigo-700">
                                        {dayjs().format('DD-MMM-YYYY')}
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Mode of Payment + Actual Amount + Bank Bal + Cheque Details */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
                            <div className="flex items-center gap-6 flex-wrap">
                                <div className="space-y-1">
                                    <label className={labelCls}>Mode Of Payment</label>
                                    <Radio.Group value={formData.paymentMode} onChange={e => updateField('paymentMode', e.target.value)} className="flex gap-4">
                                        <Radio value="cash" className="text-[11px] font-bold text-slate-700">CASH</Radio>
                                        <Radio value="bank" className="text-[11px] font-bold text-slate-700">BANK</Radio>
                                    </Radio.Group>
                                </div>
                                <div className="flex items-center gap-6 ml-auto">
                                    <div className="text-right">
                                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Actual Amount <span className="text-rose-500">*</span></div>
                                        <div className="text-[14px] font-black text-indigo-700">{actualAmount.toFixed(2)}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bank Bal <span className="text-rose-500">*</span></div>
                                        <div className="text-[14px] font-black text-slate-500">{bankBalance}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Cheque Details — always visible */}
                            <div className="border border-slate-100 rounded-lg p-3 bg-slate-50/50">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Cheque Details</div>
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="space-y-1">
                                        <label className={labelCls}>Date</label>
                                        <Input value={dayjs().format('DD-MMM-YYYY')} readOnly className={`${inputCls} bg-slate-100`} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Cheque No</label>
                                        <Input value={formData.chequeNo}
                                            onChange={e => updateField('chequeNo', e.target.value)}
                                            placeholder="Cheque No..."
                                            disabled={formData.paymentMode !== 'bank'}
                                            className={inputCls} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Bank</label>
                                        <Input value={formData.bankName}
                                            onChange={e => updateField('bankName', e.target.value)}
                                            placeholder="Bank name..."
                                            disabled={formData.paymentMode !== 'bank'}
                                            className={inputCls} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Grid: WR NO | BALANCE | RATE | DIVIDEND */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="p-1">
                                <Table
                                    columns={columns}
                                    dataSource={data}
                                    pagination={false}
                                    size="small"
                                    className="div-table"
                                    rowKey="key"
                                    scroll={{ y: 220 }}
                                    loading={isLoading}
                                    locale={{ emptyText: <span className="text-[10px] text-slate-400 py-8 block text-center">Enter member no to load pending dividends</span> }}
                                />
                            </div>
                        </motion.div>

                        {/* Narration */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100">
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Narration</span>
                            </div>
                            <div className="p-2">
                                <TextArea value={formData.narration}
                                    onChange={e => updateField('narration', e.target.value)}
                                    placeholder="Enter narration..."
                                    rows={2}
                                    className="bg-white border-none text-[11px] font-bold resize-none focus:shadow-none" />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Dividend Payment</span>
                        {formData.memberNo && (
                            <>
                                <div className="w-px h-3 bg-slate-200" />
                                <span className="text-[8px] font-bold text-slate-400">Member: {formData.memberNo}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <ShieldCheck size={12} />
                        <span className="text-[8px] font-black uppercase tracking-widest">DR L1024 → ledger</span>
                    </div>
                </div>

            </div>

            {/* Member Lookup Modal */}
            <Modal open={showLookupModal} onCancel={() => setShowLookupModal(false)} footer={null}
                width={900} centered styles={{ body: { padding: 0 } }} destroyOnClose>
                <MemberLookup isModal={true} onClose={() => setShowLookupModal(false)}
                    onSelect={(member) => {
                        updateField('memberNo', member.memberNo.toString());
                        setShowLookupModal(false);
                    }} />
            </Modal>

            <style>{`
        .div-table .ant-table-thead > tr > th { background: #f8fafc !important; padding: 8px 12px !important; border-bottom: 2px solid #f1f5f9 !important; }
        .div-table .ant-table-tbody > tr > td { padding: 6px 12px !important; border-bottom: 1px solid #f1f5f9 !important; }
        .ant-input:focus { box-shadow: none !important; }
      `}</style>
        </ConfigProvider>
    );
};

export default DividendPaymentForm;
