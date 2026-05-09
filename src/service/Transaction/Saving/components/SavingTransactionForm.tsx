// components/SavingTransactionForm.tsx

import React from 'react';
import { ConfigProvider, Input, Select, Table, Radio, Spin, DatePicker } from 'antd';
import {
    PiggyBank, RotateCcw, Save, X, ShieldCheck, Building2,
    Calendar, Banknote,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SavingTransactionHookReturn, TransactionHistoryRow } from '../interface/SavingTransactionInterfaces';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';

const { Option } = Select;
const { TextArea } = Input;

const SavingTransactionForm: React.FC<SavingTransactionHookReturn> = ({
    formData,
    transactionHistory,
    isLoading,
    isLoadingAccount,
    lastSaved,
    updateField,
    handleAccountNoChange,
    handleSave,
    handleReset,
    handleExit,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);

    const columns = [
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Trans Date</span>,
            dataIndex: 'transDate', key: 'transDate', width: '20%',
            render: (text: string) => <span className="text-[9px] font-mono text-slate-700">{text}</span>
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Voucher No</span>,
            dataIndex: 'voucherNo', key: 'voucherNo', width: '20%',
            render: (text: string) => <span className="text-[9px] font-mono font-bold text-slate-700">{text}</span>
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Acc Type</span>,
            dataIndex: 'accType', key: 'accType', width: '15%',
            render: (text: string) => <span className="text-[9px] font-mono text-slate-600">{text}</span>
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Trans Type</span>,
            dataIndex: 'transType', key: 'transType', width: '15%',
            render: (text: string) => <span className={`text-[9px] font-black ${text === 'CR' ? 'text-emerald-600' : 'text-rose-600'}`}>{text}</span>
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Amount</span>,
            dataIndex: 'amount', key: 'amount', width: '30%', align: 'right' as const,
            render: (v: number) => <span className="text-[9px] font-black text-slate-700">₹{v.toFixed(2)}</span>
        },
    ];

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: 6, fontSize: 11 } }}>
            <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-cyan-50/20 to-slate-50 font-sans selection:bg-cyan-100 overflow-hidden">

                {/* Compact Header */}
                <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-2 flex items-center justify-between z-10 shrink-0 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg text-white shadow-md" style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}>
                            <PiggyBank size={14} />
                        </div>
                        <div>
                            <h1 className="text-[10px] font-black text-slate-800 tracking-tight leading-none uppercase">Saving Voucher</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-wide leading-none">
                                <ShieldCheck size={7} className="text-cyan-500" /> Deposit / Withdrawal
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
                            {isLoading ? 'Saving' : 'Save'}
                        </button>
                        <button onClick={handleExit} className="h-7 px-2.5 bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Compact Workspace */}
                <div className="flex-1 overflow-auto p-2 custom-scrollbar-sv">
                    <div className="max-w-6xl mx-auto space-y-2">

                        {/* Success banner — compact */}
                        <AnimatePresence>
                            {lastSaved && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-gradient-to-r from-emerald-50 to-emerald-100/50 border border-emerald-300 rounded-lg p-2.5 flex items-center justify-between overflow-hidden"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="bg-emerald-500 p-1.5 rounded-lg text-white shrink-0">
                                            <Save size={12} />
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div>
                                                <div className="text-[7px] font-bold text-emerald-600 uppercase tracking-wide">
                                                    {lastSaved.type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                                                </div>
                                                <div className="text-[11px] font-black text-emerald-800">{lastSaved.voucherNo}</div>
                                            </div>
                                            <div>
                                                <div className="text-[7px] font-bold text-emerald-600 uppercase tracking-wide">A/C No</div>
                                                <div className="text-[10px] font-bold text-emerald-800">{lastSaved.accountNo}</div>
                                            </div>
                                            <div>
                                                <div className="text-[7px] font-bold text-emerald-600 uppercase tracking-wide">Amount</div>
                                                <div className="text-[11px] font-black text-emerald-800">
                                                    ₹{lastSaved.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleReset}
                                        className="text-[8px] font-black text-emerald-600 hover:text-emerald-800 uppercase tracking-wide flex items-center gap-1 shrink-0 px-2 py-1 hover:bg-emerald-200/50 rounded transition-all"
                                    >
                                        <RotateCcw size={9} /> New
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Row 1: Trans Date + A/C No */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="grid grid-cols-12 gap-2">
                                <div className="col-span-9 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5">
                                        A/C No <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <Input
                                            value={formData.accountNo}
                                            onChange={e => {
                                                updateField('accountNo', e.target.value);
                                                if (e.target.value.length >= 3) {
                                                    handleAccountNoChange(e.target.value);
                                                }
                                            }}
                                            placeholder="Enter account number..."
                                            className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-mono font-bold text-cyan-600 focus:bg-white focus:border-cyan-300"
                                        />
                                        {isLoadingAccount && (
                                            <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                                <Spin size="small" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="col-span-3 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Calendar size={8} className="text-slate-400" />
                                        Trans Date
                                    </label>
                                    <DatePicker
                                        value={formData.transDate ? dayjs(formData.transDate) : null}
                                        onChange={d => updateField('transDate', d)}
                                        className="w-full h-7 sv-datepicker"
                                        format="DD-MMM-YY"
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Row 2: Balance Info */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="grid grid-cols-12 gap-2 text-[9px]">
                                <div className="col-span-3">
                                    <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Current Balance</div>
                                    <div className="text-[11px] font-black text-slate-700">₹{formData.currentBalance.toFixed(2)}</div>
                                </div>
                                <div className="col-span-3">
                                    <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Minimum Balance</div>
                                    <div className="text-[11px] font-black text-slate-700">₹{formData.minimumBalance.toFixed(2)}</div>
                                </div>
                                <div className="col-span-2">
                                    <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Unpass Cr.</div>
                                    <div className="text-[11px] font-black text-emerald-600">₹{formData.unpassCr.toFixed(2)}</div>
                                </div>
                                <div className="col-span-2">
                                    <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Unpass Dr.</div>
                                    <div className="text-[11px] font-black text-rose-600">₹{formData.unpassDr.toFixed(2)}</div>
                                </div>
                                <div className="col-span-2">
                                    <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Available Bal</div>
                                    <div className="text-[11px] font-black text-cyan-700">₹{formData.availableBalance.toFixed(2)}</div>
                                </div>
                            </div>
                            <div className="mt-2 pt-2 border-t border-slate-100">
                                <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Withdrawable Balance</div>
                                <div className="text-[12px] font-black text-purple-700">₹{formData.withdrawableBalance.toFixed(2)}</div>
                            </div>
                        </motion.div>

                        {/* Row 3: Transaction Type + Amount */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="grid grid-cols-12 gap-2">
                                <div className="col-span-6 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5">Transaction Type</label>
                                    <Select
                                        value={formData.transactionType}
                                        onChange={v => updateField('transactionType', v)}
                                        className="w-full h-7 sv-select"
                                    >
                                        <Option value="deposit">Deposit (Receipt)</Option>
                                        <Option value="withdrawal">Withdrawal (Payment)</Option>
                                    </Select>
                                </div>
                                <div className="col-span-6 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5">Amount (₹) <span className="text-rose-500">*</span></label>
                                    <Input
                                        type="number"
                                        value={formData.amount}
                                        onChange={e => updateField('amount', e.target.value)}
                                        placeholder="0.00"
                                        className={`h-7 rounded text-[10px] font-black text-right pr-2 focus:bg-white ${formData.transactionType === 'deposit' ? 'bg-emerald-50/30 border-emerald-200 text-emerald-700 focus:border-emerald-400' : 'bg-rose-50/30 border-rose-200 text-rose-700 focus:border-rose-400'}`}
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Row 4: Mode of Payment + Cheque Details */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }}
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
                                    <div className="text-right bg-cyan-50 px-2 py-1 rounded border border-cyan-200">
                                        <div className="text-[7px] font-black text-cyan-500 uppercase tracking-wide">Actual Amount</div>
                                        <div className="text-[12px] font-black text-cyan-700">₹{formData.actualAmount.toFixed(2)}</div>
                                    </div>
                                    <div className="text-right bg-slate-50 px-2 py-1 rounded border border-slate-200">
                                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Bank Bal</div>
                                        <div className="text-[12px] font-black text-slate-600">₹{formData.bankBal.toFixed(2)}</div>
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
                                                <DatePicker
                                                    value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                    onChange={d => updateField('chequeDate', d)}
                                                    className="w-full h-7 sv-datepicker"
                                                    format="DD-MMM-YY"
                                                />
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Cheque No</label>
                                                <Input
                                                    value={formData.chequeNo}
                                                    onChange={e => updateField('chequeNo', e.target.value)}
                                                    placeholder="Cheque No..."
                                                    className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-cyan-300"
                                                />
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Bank</label>
                                                <Input
                                                    value={formData.bankName}
                                                    onChange={e => updateField('bankName', e.target.value)}
                                                    placeholder="Bank name..."
                                                    className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-cyan-300"
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* Transaction History Table */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-cyan-50/30 px-2.5 py-1 border-b border-slate-200">
                                <span className="text-[8px] font-black text-slate-700 uppercase tracking-wide">Transaction History</span>
                            </div>
                            <div className="p-1">
                                <Table
                                    columns={columns}
                                    dataSource={transactionHistory}
                                    pagination={false}
                                    size="small"
                                    className="sv-compact-table"
                                    rowKey={(record, index) => `${record.voucherNo}-${index}`}
                                    scroll={{ y: 150 }}
                                    loading={isLoadingAccount}
                                    locale={{ emptyText: <span className="text-[9px] text-slate-400 py-4 block">Enter A/C No to view history</span> }}
                                />
                            </div>
                        </motion.div>

                        {/* Mode of Operation + Operators */}
                        {(formData.modeOfOperation || formData.operators) && (
                            <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                                className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Mode Of Operation</div>
                                        <div className="text-[10px] font-bold text-slate-700 mt-0.5 bg-slate-50 px-2 py-1 rounded">{formData.modeOfOperation || '-'}</div>
                                    </div>
                                    <div>
                                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Operators</div>
                                        <div className="text-[10px] font-bold text-slate-700 mt-0.5 bg-slate-50 px-2 py-1 rounded">{formData.operators || '-'}</div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Narration - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-cyan-50/30 px-2.5 py-1 border-b border-slate-200">
                                <span className="text-[8px] font-black text-slate-700 uppercase tracking-wide">Narration <span className="text-rose-500">*</span></span>
                            </div>
                            <div className="p-1.5">
                                <TextArea
                                    value={formData.narration}
                                    onChange={e => updateField('narration', e.target.value)}
                                    placeholder="Enter narration..."
                                    rows={2}
                                    className="bg-white border-slate-200 text-[10px] font-semibold resize-none focus:border-cyan-300"
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Compact Footer */}
                <div className="px-3 py-1.5 bg-white/80 backdrop-blur-sm border-t border-slate-200/60 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse" />
                            <span className="text-[8px] font-black text-slate-600 uppercase tracking-wide">Saving Voucher</span>
                        </div>
                        {formData.accountNo && (
                            <>
                                <div className="w-px h-2.5 bg-slate-200" />
                                <span className="text-[8px] font-semibold text-slate-400">A/C: {formData.accountNo}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="bg-cyan-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <ShieldCheck size={9} className="text-cyan-600" />
                            <span className="text-[7px] font-black text-cyan-600 uppercase tracking-wide">Saving A/C</span>
                        </div>
                    </div>
                </div>

            </div>

            <style>{`
        .custom-scrollbar-sv::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar-sv::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-sv::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #cffafe, #a5f3fc); border-radius: 10px; }
        .custom-scrollbar-sv::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #a5f3fc, #67e8f9); }
        
        .sv-select .ant-select-selector {
          background: #f8fafc !important;
          border-color: #e2e8f0 !important;
          height: 28px !important;
          min-height: 28px !important;
          padding: 0 8px !important;
          border-radius: 6px !important;
          font-size: 10px !important;
          font-weight: 700 !important;
        }
        
        .sv-select .ant-select-selection-item {
          line-height: 26px !important;
          font-size: 10px !important;
        }
        
        .sv-select:hover .ant-select-selector,
        .sv-select.ant-select-focused .ant-select-selector {
          background: white !important;
          border-color: #06b6d4 !important;
          box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.1) !important;
        }
        
        .sv-datepicker {
          background: #f8fafc !important;
          border-color: #e2e8f0 !important;
          border-radius: 6px !important;
          font-size: 10px !important;
          font-weight: 700 !important;
        }
        
        .sv-datepicker:hover,
        .sv-datepicker.ant-picker-focused {
          background: white !important;
          border-color: #06b6d4 !important;
          box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.1) !important;
        }
        
        .sv-datepicker .ant-picker-input > input {
          font-size: 10px !important;
          font-weight: 700 !important;
        }
        
        .sv-compact-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          padding: 6px 8px !important; 
          border-bottom: 2px solid #e2e8f0 !important;
          font-weight: 800 !important;
        }
        .sv-compact-table .ant-table-tbody > tr > td { 
          padding: 3px 6px !important; 
          border-bottom: 1px solid #f1f5f9 !important; 
        }
        .sv-compact-table .ant-table-tbody > tr:hover > td {
          background: #ecfdf5 !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-input-number-focused { 
          box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.1) !important; 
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

export default SavingTransactionForm;
