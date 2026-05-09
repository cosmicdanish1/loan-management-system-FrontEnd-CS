// components/DividendPaymentForm.tsx

import React, { useState } from 'react';
import { ConfigProvider, Input, Select, Table, Radio, Modal } from 'antd';
import {
    Banknote, RotateCcw, Save, X, ShieldCheck, Building2,
    Users, Search, Calendar,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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

    const columns = [
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">WR No</span>,
            dataIndex: 'wrNo', key: 'wrNo',
            render: (text: string) => <span className="text-[9px] font-mono font-bold text-slate-700">{text}</span>
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Balance</span>,
            dataIndex: 'balance', key: 'balance', align: 'right' as const,
            render: (v: number) => <span className="text-[9px] font-mono text-slate-600">{v.toFixed(2)}</span>
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Rate</span>,
            dataIndex: 'rate', key: 'rate', align: 'right' as const,
            render: (v: number) => <span className="text-[9px] font-mono text-purple-600">{v.toFixed(2)}%</span>
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Dividend</span>,
            dataIndex: 'dividend', key: 'dividend', align: 'right' as const,
            render: (v: number) => <span className="text-[9px] font-black text-emerald-600">{v.toFixed(2)}</span>
        },
    ];

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: 6, fontSize: 11 } }}>
            <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50 font-sans selection:bg-purple-100 overflow-hidden">

                {/* Compact Header */}
                <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-2 flex items-center justify-between z-10 shrink-0 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg text-white shadow-md" style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}>
                            <Banknote size={14} />
                        </div>
                        <div>
                            <h1 className="text-[10px] font-black text-slate-800 tracking-tight leading-none uppercase">Dividend Payment</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-wide leading-none">
                                <ShieldCheck size={7} className="text-purple-500" /> DR L1024 → Ledger
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <button onClick={handleReset} className="h-7 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
                            <RotateCcw size={10} /> Reset
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className={`h-7 px-3 text-white rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide shadow-md ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}
                        >
                            {isLoading ? <RotateCcw size={10} className="animate-spin" /> : <Save size={10} />}
                            {isLoading ? 'Processing' : 'Disburse'}
                        </button>
                        <button onClick={handleExit} className="h-7 px-2.5 bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Compact Workspace */}
                <div className="flex-1 overflow-auto p-2 custom-scrollbar-div">
                    <div className="max-w-6xl mx-auto space-y-2">

                        {/* Member No + Trans Date + Sub Division - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="grid grid-cols-12 gap-2 items-end">
                                {/* Member No */}
                                <div className="col-span-5 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Users size={8} className="text-purple-500" />
                                        Member No <span className="text-rose-500">*</span>
                                        <span className="ml-1 normal-case font-normal text-slate-400 text-[7px]">(PgUp for list)</span>
                                    </label>
                                    <div className="flex gap-1">
                                        <Input
                                            value={formData.memberNo}
                                            onChange={e => updateField('memberNo', e.target.value)}
                                            onKeyDown={e => { if (e.key === 'PageUp') { e.preventDefault(); setShowLookupModal(true); } }}
                                            placeholder="Enter member no..."
                                            className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-mono font-bold text-purple-600 focus:bg-white focus:border-purple-300"
                                        />
                                        <button onClick={() => setShowLookupModal(true)}
                                            className="h-7 w-7 bg-purple-100 hover:bg-purple-600 hover:text-white rounded flex items-center justify-center text-purple-600 transition-all active:scale-90 shrink-0"
                                            title="Search (PgUp)">
                                            <Search size={12} />
                                        </button>
                                    </div>
                                </div>

                                {/* Sub Division */}
                                <div className="col-span-4 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Building2 size={8} className="text-slate-400" />
                                        Sub Division <span className="text-rose-500">*</span>
                                    </label>
                                    <Input value={formData.subDivision}
                                        onChange={e => updateField('subDivision', e.target.value)}
                                        placeholder="Sub Division..."
                                        className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-purple-300" />
                                </div>

                                {/* Trans Date */}
                                <div className="col-span-3 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Calendar size={8} className="text-slate-400" />
                                        Trans Date
                                    </label>
                                    <div className="h-7 flex items-center px-2 bg-purple-50/30 border border-purple-200 rounded text-[10px] font-black text-purple-700">
                                        {dayjs().format('DD-MMM-YY')}
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Mode of Payment + Actual Amount + Bank Bal + Cheque Details - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="flex items-center gap-4 flex-wrap">
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Banknote size={8} className="text-slate-400" />
                                        Mode Of Payment
                                    </label>
                                    <Radio.Group value={formData.paymentMode} onChange={e => updateField('paymentMode', e.target.value)} className="flex gap-3">
                                        <Radio value="cash" className="text-[10px] font-bold text-slate-700">CASH</Radio>
                                        <Radio value="bank" className="text-[10px] font-bold text-slate-700">BANK</Radio>
                                    </Radio.Group>
                                </div>
                                <div className="flex items-center gap-3 ml-auto">
                                    <div className="text-right bg-purple-50 px-2 py-1 rounded border border-purple-200">
                                        <div className="text-[7px] font-black text-purple-500 uppercase tracking-wide">Actual Amount <span className="text-rose-500">*</span></div>
                                        <div className="text-[12px] font-black text-purple-700">₹{actualAmount.toFixed(2)}</div>
                                    </div>
                                    <div className="text-right bg-slate-50 px-2 py-1 rounded border border-slate-200">
                                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Bank Bal <span className="text-rose-500">*</span></div>
                                        <div className="text-[12px] font-black text-slate-600">₹{bankBalance}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Cheque Details — shown when BANK selected */}
                            <AnimatePresence>
                                {formData.paymentMode === 'bank' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="border-t border-slate-200 mt-2 pt-2"
                                    >
                                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Cheque Details</div>
                                        <div className="grid grid-cols-3 gap-2">
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Date</label>
                                                <Input value={dayjs().format('DD-MMM-YY')} readOnly className="h-7 bg-slate-100 border-slate-200 rounded text-[10px] font-bold" />
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Cheque No</label>
                                                <Input value={formData.chequeNo}
                                                    onChange={e => updateField('chequeNo', e.target.value)}
                                                    placeholder="Cheque No..."
                                                    className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-purple-300" />
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Bank</label>
                                                <Input value={formData.bankName}
                                                    onChange={e => updateField('bankName', e.target.value)}
                                                    placeholder="Bank name..."
                                                    className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-purple-300" />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* Grid: WR NO | BALANCE | RATE | DIVIDEND - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="p-1">
                                <Table
                                    columns={columns}
                                    dataSource={data}
                                    pagination={false}
                                    size="small"
                                    className="div-compact-table"
                                    rowKey="key"
                                    scroll={{ y: 220 }}
                                    loading={isLoading}
                                    locale={{ emptyText: <span className="text-[9px] text-slate-400 py-6 block">Enter member no to load pending dividends</span> }}
                                />
                            </div>
                        </motion.div>

                        {/* Narration - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-purple-50/30 px-2.5 py-1 border-b border-slate-200">
                                <span className="text-[8px] font-black text-slate-700 uppercase tracking-wide">Narration</span>
                            </div>
                            <div className="p-1.5">
                                <TextArea value={formData.narration}
                                    onChange={e => updateField('narration', e.target.value)}
                                    placeholder="Enter narration..."
                                    rows={2}
                                    className="bg-white border-slate-200 text-[10px] font-semibold resize-none focus:border-purple-300" />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Compact Footer */}
                <div className="px-3 py-1.5 bg-white/80 backdrop-blur-sm border-t border-slate-200/60 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
                            <span className="text-[8px] font-black text-slate-600 uppercase tracking-wide">Dividend Payment</span>
                        </div>
                        {formData.memberNo && (
                            <>
                                <div className="w-px h-2.5 bg-slate-200" />
                                <span className="text-[8px] font-semibold text-slate-400 max-w-[200px] truncate">Member: {formData.memberNo}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="bg-purple-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <ShieldCheck size={9} className="text-purple-600" />
                            <span className="text-[7px] font-black text-purple-600 uppercase tracking-wide">DR L1024</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* Member Lookup Modal */}
            <Modal open={showLookupModal} onCancel={() => setShowLookupModal(false)} footer={null}
                width={1000} centered styles={{ body: { padding: 0 } }} destroyOnClose
                title={<div className="flex items-center gap-2 py-1"><div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center shadow-md"><Users size={16} className="text-white" /></div><div><div className="text-sm font-black text-slate-800">Member Lookup</div><div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Select Member</div></div></div>}>
                <div className="p-2">
                    <MemberLookup isModal={true} onClose={() => setShowLookupModal(false)}
                        onSelect={(member) => {
                            updateField('memberNo', member.memberNo.toString());
                            setShowLookupModal(false);
                        }} />
                </div>
            </Modal>

            <style>{`
        .custom-scrollbar-div::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar-div::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-div::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #e9d5ff, #d8b4fe); border-radius: 10px; }
        .custom-scrollbar-div::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #d8b4fe, #c084fc); }
        
        .div-compact-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          padding: 6px 8px !important; 
          border-bottom: 2px solid #e2e8f0 !important;
          font-weight: 800 !important;
        }
        .div-compact-table .ant-table-tbody > tr > td { 
          padding: 3px 6px !important; 
          border-bottom: 1px solid #f1f5f9 !important; 
        }
        .div-compact-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-input-number-focused { 
          box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.1) !important; 
        }
        
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        
        .ant-radio-wrapper { font-size: 10px !important; }
        .ant-radio-inner { width: 14px !important; height: 14px !important; }
        .ant-radio-inner::after { width: 14px !important; height: 14px !important; top: 2px !important; left: 2px !important; }
      `}</style>
        </ConfigProvider>
    );
};

export default DividendPaymentForm;
