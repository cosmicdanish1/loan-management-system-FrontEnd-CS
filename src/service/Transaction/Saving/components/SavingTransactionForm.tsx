// components/SavingTransactionForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Radio,
    DatePicker,
    Table
} from 'antd';
import {
    PiggyBank,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    Calendar,
    CreditCard,
    User,
    Wallet,
    ArrowRightLeft,
    Banknote,
    TrendingUp,
    TrendingDown,
    FileText,
    AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SavingTransactionHookReturn } from '../interface/SavingTransactionInterfaces';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const SavingTransactionForm: React.FC<SavingTransactionHookReturn> = ({
    formData,
    accountBalance,
    data,
    updateField,
    handleSave,
    handleReset,
    handleExit,
}) => {

    // Dummy columns for the ledger, as per standard implementation
    const columns = [
        {
            title: 'Trans ID',
            dataIndex: 'id',
            key: 'id',
            width: '20%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-700">{text}</span>
        },
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            width: '20%',
            render: (text: string) => <span className="text-[10px] font-medium text-slate-500">{text}</span>
        },
        {
            title: 'Particulars',
            dataIndex: 'particulars',
            key: 'particulars',
            width: '40%',
            render: (text: string) => <span className="text-[10px] font-bold text-slate-600">{text}</span>
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            width: '20%',
            align: 'right' as const,
            render: (amount: number) => <span className={`text-[10px] font-black ${amount > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>₹{Math.abs(amount).toFixed(2)}</span>
        },
    ]

    const isDeposit = formData.transactionType === 'deposit';

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: isDeposit ? '#10b981' : '#f43f5e', // Emerald for deposit, Rose for withdrawal
                    borderRadius: 8,
                },
            }}
        >
            <div className={`h-screen flex flex-col bg-slate-50 font-sans selection:${isDeposit ? 'bg-emerald-100' : 'bg-rose-100'} overflow-hidden text-slate-900 transition-colors duration-500`}>

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className={`${isDeposit ? 'bg-emerald-600 shadow-emerald-600/20' : 'bg-rose-600 shadow-rose-600/20'} p-1.5 rounded-lg text-white shadow-lg transition-colors duration-500`}>
                            <PiggyBank size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Savings Operations</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className={isDeposit ? "text-emerald-400" : "text-rose-400"} /> Core Banking Module
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} className={`h-7 px-4 ${isDeposit ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20' : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'} text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg`}>
                            <Save size={12} /> Process {isDeposit ? 'Deposit' : 'Withdrawal'}
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3 pb-4">

                        {/* Operation Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Left Panel: Transaction Controls */}
                            <motion.div
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <ArrowRightLeft size={12} className={isDeposit ? "text-emerald-600" : "text-rose-600"} />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Transaction Vector</span>
                                </div>
                                <div className="p-4 space-y-4">
                                    {/* Operation Switcher */}
                                    <div className="h-10 bg-slate-100 p-1 rounded-lg flex border border-slate-200">
                                        <button
                                            onClick={() => updateField('transactionType', 'deposit')}
                                            className={`flex-1 flex items-center justify-center gap-2 rounded-md text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${isDeposit ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                        >
                                            <TrendingUp size={14} /> Deposit
                                        </button>
                                        <button
                                            onClick={() => updateField('transactionType', 'withdrawal')}
                                            className={`flex-1 flex items-center justify-center gap-2 rounded-md text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${!isDeposit ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                        >
                                            <TrendingDown size={14} /> Withdrawal
                                        </button>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Account Identification</label>
                                        <div className="relative group">
                                            <CreditCard size={13} className={`absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 transition-colors ${isDeposit ? 'group-focus-within:text-emerald-500' : 'group-focus-within:text-rose-500'}`} />
                                            <Input
                                                value={formData.accountNo}
                                                onChange={(e) => updateField('accountNo', e.target.value)}
                                                placeholder="Account Number..."
                                                className="h-9 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[12px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Member ID</label>
                                        <div className="relative group">
                                            <User size={13} className={`absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 transition-colors ${isDeposit ? 'group-focus-within:text-emerald-500' : 'group-focus-within:text-rose-500'}`} />
                                            <Input
                                                value={formData.memberNo}
                                                onChange={(e) => updateField('memberNo', e.target.value)}
                                                placeholder="Member ID..."
                                                className="h-9 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[12px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                                disabled // Usually auto-filled based on Acc No
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Right Panel: Financial Context */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <Wallet size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Financial Context</span>
                                </div>
                                <div className="p-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Balance Report */}
                                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col justify-center items-center h-full">
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Available Balance</span>
                                            <div className="text-3xl font-black text-slate-700 tracking-tighter">
                                                ₹{accountBalance.toFixed(2)}
                                            </div>
                                            <div className={`mt-2 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest ${accountBalance >= 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                                {accountBalance >= 0 ? 'Solvent' : 'Overdrawn'}
                                            </div>
                                        </div>

                                        {/* Amount Input */}
                                        <div className={`rounded-xl p-4 border flex flex-col justify-center h-full transition-colors duration-300 ${isDeposit ? 'bg-emerald-50/50 border-emerald-100/50' : 'bg-rose-50/50 border-rose-100/50'}`}>
                                            <span className={`text-[9px] font-black uppercase tracking-widest mb-2 ${isDeposit ? 'text-emerald-400' : 'text-rose-400'}`}>Transaction Amount</span>
                                            <div className="relative">
                                                <span className={`absolute left-0 top-1/2 -translate-y-1/2 text-lg font-black ${isDeposit ? 'text-emerald-300' : 'text-rose-300'}`}>₹</span>
                                                <Input
                                                    value={formData.amount}
                                                    onChange={(e) => updateField('amount', e.target.value)}
                                                    placeholder="0.00"
                                                    className={`h-12 pl-6 bg-transparent border-none text-4xl font-black placeholder:text-black/10 focus:shadow-none p-0 ${isDeposit ? 'text-emerald-600' : 'text-rose-600'}`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Settlement Details */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Banknote size={12} className={isDeposit ? "text-emerald-600" : "text-rose-600"} />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Settlement Protocol</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">

                                {/* Payment Mode */}
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Instrument</label>
                                    <div className="h-8 bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center">
                                        <Radio.Group
                                            value={formData.paymentMode}
                                            onChange={(e) => updateField('paymentMode', e.target.value)}
                                            className="flex w-full"
                                        >
                                            <Radio value="cash" className={`flex-1 text-[10px] font-bold text-slate-600 transition-colors justify-center ${isDeposit ? 'hover:text-emerald-600' : 'hover:text-rose-600'}`}>CASH</Radio>
                                            <Radio value="cheque" className={`flex-1 text-[10px] font-bold text-slate-600 transition-colors justify-center ${isDeposit ? 'hover:text-emerald-600' : 'hover:text-rose-600'}`}>CHQ</Radio>
                                            <Radio value="transfer" className={`flex-1 text-[10px] font-bold text-slate-600 transition-colors justify-center ${isDeposit ? 'hover:text-emerald-600' : 'hover:text-rose-600'}`}>TRF</Radio>
                                        </Radio.Group>
                                    </div>
                                </div>

                                {/* Date */}
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Value Date</label>
                                    <DatePicker
                                        value={formData.transactionDate}
                                        onChange={(date) => updateField('transactionDate', date)}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        format="DD-MMM-YYYY"
                                    />
                                </div>

                                {/* Extended Fields for Non-Cash */}
                                {formData.paymentMode !== 'cash' && (
                                    <>
                                        <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Reference No.</label>
                                            <Input
                                                value={formData.chequeNo}
                                                onChange={(e) => updateField('chequeNo', e.target.value)}
                                                placeholder="Ref / Chq No..."
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Bank Entity</label>
                                            <Input
                                                value={formData.bankName}
                                                onChange={(e) => updateField('bankName', e.target.value)}
                                                placeholder="Bank Name..."
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        </motion.div>

                        {/* Annotation & History */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                            {/* Annotation */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden h-full"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <FileText size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Administrative Annotation</span>
                                </div>
                                <div className="p-1 h-full">
                                    <TextArea
                                        value={formData.narration}
                                        onChange={(e) => updateField('narration', e.target.value)}
                                        placeholder="Enter narration details..."
                                        rows={4}
                                        className="bg-white border-none text-[11px] font-bold p-3 resize-none focus:shadow-none inset-shadow-input rounded-lg h-full"
                                    />
                                </div>
                            </motion.div>

                            {/* Mini Ledger */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden h-full flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <FileText size={12} className="text-slate-500" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Recent Activity</span>
                                </div>
                                <div className="p-0 flex-1 overflow-auto">
                                    <Table
                                        columns={columns}
                                        dataSource={data}
                                        pagination={false}
                                        className="premium-monitor-table"
                                        size="small"
                                        locale={{
                                            emptyText: (
                                                <div className="py-8 flex flex-col items-center gap-2 opacity-50">
                                                    <AlertCircle size={24} className="text-slate-300" />
                                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">No Recent Transactions</span>
                                                </div>
                                            )
                                        }}
                                    />
                                </div>
                            </motion.div>
                        </div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Retail Banking Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Op: {isDeposit ? 'CR_DEP' : 'DR_WDL'}
                            </span>
                        </div>
                    </div>
                    <div className={`flex items-center gap-1.5 text-[8px] font-black uppercase tracking-widest ${isDeposit ? 'text-emerald-500' : 'text-rose-500'}`}>
                        <ShieldCheck size={12} /> Secure Tunnel
                    </div>
                </div>
            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
          border-color: ${isDeposit ? '#10b981' : '#f43f5e'} !important;
        }

        .custom-select-premium .ant-select-selector {
           background-color: #f8fafc !important;
           border: 1px solid #f1f5f9 !important;
           height: 32px !important;
           padding: 0 12px !important;
           display: flex !important;
           align-items: center !important;
           border-radius: 8px !important;
           font-weight: 700 !important;
           font-size: 11px !important;
           color: #334155 !important;
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }

        .premium-monitor-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          color: #64748b !important;
          font-size: 8px !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 8px 12px !important;
        }

        .premium-monitor-table .ant-table-tbody > tr > td {
          padding: 4px 12px !important;
          border-bottom: 1px solid #f8fafc !important;
        }

        .ant-radio-wrapper {
           margin-right: 0 !important;
           display: flex !important;
           align-items: center !important;
           justify-content: center !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default SavingTransactionForm;
