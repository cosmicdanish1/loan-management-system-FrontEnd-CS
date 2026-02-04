import React, { useCallback } from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Radio,
    DatePicker,
    Modal
} from 'antd';
import {
    Receipt as ReceiptIcon,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    CreditCard,
    User,
    Wallet,
    Landmark,
    FileText,
    TrendingDown,
    DollarSign,
    AlertCircle,
    Search,
    Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ReceiptHookReturn, ReceiptEntry } from '../interface/ReceiptInterfaces';
import dayjs from 'dayjs';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;
const { TextArea } = Input;

const months = [
    'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
    'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
];

const years = Array.from({ length: 11 }, (_, i) => (dayjs().year() - 5 + i).toString());

const ReceiptForm: React.FC<ReceiptHookReturn> = ({
    formData,
    flnBal,
    elnBal,
    flnBalIntl,
    actualAmount,
    bankBalance,
    data,
    isLoading,
    showLookupModal,
    setShowLookupModal,
    updateField,
    updateEntry,
    handleSave,
    handleCancel,
    handleExit,
}) => {

    const columns = [
        {
            title: 'Allocation Code',
            dataIndex: 'code',
            key: 'code',
            width: '15%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-700">{text}</span>
        },
        {
            title: 'Description',
            dataIndex: 'name',
            key: 'name',
            width: '35%',
            render: (text: string) => <span className="text-[10px] font-bold text-slate-600">{text}</span>
        },
        {
            title: 'Reference No.',
            dataIndex: 'rdSrNo',
            key: 'rdSrNo',
            width: '25%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-500">{text || '--'}</span>
        },
        {
            title: 'Receipt Amount',
            dataIndex: 'amount',
            key: 'amount',
            width: '25%',
            align: 'right' as const,
            render: (amount: number, record: ReceiptEntry) => (
                <div className="flex justify-end">
                    <Input
                        type="number"
                        value={amount || ''}
                        onChange={(e) => updateEntry(record.key, parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="w-24 h-7 text-right text-[10px] font-black text-indigo-600 bg-slate-50 border-none rounded focus:bg-white"
                    />
                </div>
            )
        },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#6366f1',
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900 relative">

                {isLoading && (
                    <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] z-[100] flex items-center justify-center">
                        <div className="bg-white/90 p-4 rounded-2xl shadow-2xl border border-slate-100 flex flex-col items-center gap-3">
                            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Synchronizing Financials</span>
                        </div>
                    </div>
                )}

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-600/20">
                            <ReceiptIcon size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Receipt Entry</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Member Deposit Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleCancel} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                            <Save size={12} /> Commit Receipt
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-6xl mx-auto space-y-3 pb-4">

                        {/* Attribution Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Identity & Core Details */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <User size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Entity Attribution</span>
                                </div>
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Deposit Modality</label>
                                        <Select
                                            value={formData.receiptType}
                                            onChange={(val) => updateField('receiptType', val)}
                                            className="w-full h-8 custom-select-premium"
                                        >
                                            <Option value="receipt">Standard Receipt</Option>
                                            <Option value="general">General Receipt</Option>
                                            <Option value="demand">Demand Receipt</Option>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Fiscal Period</label>
                                        <div className="flex gap-2">
                                            <Select
                                                value={formData.selectedMonth}
                                                onChange={(val) => updateField('selectedMonth', val)}
                                                className="w-20 h-8 custom-select-premium"
                                            >
                                                {months.map(m => <Option key={m} value={m}>{m}</Option>)}
                                            </Select>
                                            <Select
                                                value={formData.selectedYear}
                                                onChange={(val) => updateField('selectedYear', val)}
                                                className="flex-1 h-8 custom-select-premium"
                                            >
                                                {years.map(y => <Option key={y} value={y}>{y}</Option>)}
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Identification</label>
                                        <div className="relative group">
                                            <CreditCard size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.memberNo}
                                                onChange={(e) => updateField('memberNo', e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'PageUp') setShowLookupModal(true);
                                                }}
                                                placeholder="Membership No..."
                                                className="h-8 pl-9 pr-12 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                            <button
                                                onClick={() => setShowLookupModal(true)}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 rounded transition-colors"
                                            >
                                                <Search size={12} className="text-slate-400 hover:text-indigo-600" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-1 md:col-span-2">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Beneficiary Identity</label>
                                        <div className="relative group">
                                            <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                                            <Input
                                                value={formData.memberName}
                                                readOnly
                                                placeholder="Member Name (Auto-populated)"
                                                className="h-8 pl-9 bg-slate-100 border-none rounded-lg text-[11px] font-black text-indigo-900 focus:outline-none cursor-default"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Office / Branch</label>
                                        <div className="relative group">
                                            <Building2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                                            <Input
                                                value={formData.office}
                                                readOnly
                                                placeholder="Unit / Branch..."
                                                className="h-8 pl-9 bg-slate-100 border-none rounded-lg text-[11px] font-bold text-slate-600 focus:outline-none cursor-default"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Balance Indicators */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <TrendingDown size={12} className="text-rose-500" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Liability Overview</span>
                                </div>
                                <div className="p-3 flex-1 flex flex-col gap-2">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="bg-rose-50/50 p-2 rounded-lg border border-rose-100/50">
                                            <span className="text-[7px] font-black text-rose-400 uppercase tracking-widest">Regular Loan</span>
                                            <div className="text-xs font-black text-rose-700 mt-0.5">₹{Math.abs(flnBal).toFixed(2)}</div>
                                        </div>
                                        <div className="bg-rose-50/50 p-2 rounded-lg border border-rose-100/50">
                                            <span className="text-[7px] font-black text-rose-400 uppercase tracking-widest">Emergency Loan</span>
                                            <div className="text-xs font-black text-rose-700 mt-0.5">₹{Math.abs(elnBal).toFixed(2)}</div>
                                        </div>
                                        <div className="bg-rose-50/50 p-2 rounded-lg border border-rose-100/50 col-span-2">
                                            <span className="text-[7px] font-black text-rose-400 uppercase tracking-widest">Accrued Interest (Est.)</span>
                                            <div className="text-xs font-black text-rose-700 mt-0.5">₹{flnBalIntl.toFixed(2)}</div>
                                        </div>
                                    </div>
                                    <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total Exposure</span>
                                        <span className="text-sm font-black text-rose-600">₹{(Math.abs(flnBal) + Math.abs(elnBal) + flnBalIntl).toFixed(2)}</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Payment & Liquidity Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Wallet size={12} className="text-emerald-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Capital Settlement & Liquidity</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

                                {/* Payment Mode Selector */}
                                <div className="lg:col-span-1 space-y-1">
                                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Settlement Instrument</label>
                                    <div className="h-8 bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center">
                                        <Radio.Group
                                            value={formData.paymentMode}
                                            onChange={(e) => updateField('paymentMode', e.target.value)}
                                            className="flex w-full"
                                        >
                                            <Radio value="cash" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-emerald-600 transition-colors justify-center">CASH</Radio>
                                            <Radio value="bank" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-emerald-600 transition-colors justify-center">BANK</Radio>
                                        </Radio.Group>
                                    </div>
                                </div>

                                {/* Live Financials */}
                                <div className="lg:col-span-3 grid grid-cols-2 gap-4">
                                    <div className="px-4 py-2 bg-indigo-50 rounded-lg border border-indigo-100 flex items-center justify-between">
                                        <div>
                                            <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">Receipt Total</div>
                                            <div className="text-xl font-black text-indigo-700 tracking-tight leading-none">₹{actualAmount.toFixed(2)}</div>
                                        </div>
                                        <DollarSign size={20} className="text-indigo-200" />
                                    </div>
                                    <div className="px-4 py-2 bg-emerald-50 rounded-lg border border-emerald-100 flex items-center justify-between">
                                        <div>
                                            <div className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">Bank Liquidity</div>
                                            <div className="text-xl font-black text-emerald-700 tracking-tight leading-none">₹{bankBalance.toFixed(2)}</div>
                                        </div>
                                        <Landmark size={20} className="text-emerald-200" />
                                    </div>
                                </div>

                                {/* Bank Details (Conditional) */}
                                {formData.paymentMode === 'bank' && (
                                    <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-4 gap-4 pt-2 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="space-y-1">
                                            <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Instrument Date</label>
                                            <DatePicker
                                                value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                onChange={(date) => updateField('chequeDate', date)}
                                                className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                                format="DD-MMM-YYYY"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Cheque / Ref No.</label>
                                            <Input
                                                value={formData.chequeNo}
                                                onChange={(e) => updateField('chequeNo', e.target.value)}
                                                placeholder="CHQ-000000"
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Clearing Bank</label>
                                            <Input
                                                value={formData.bankName}
                                                onChange={(e) => updateField('bankName', e.target.value)}
                                                placeholder="Enter Bank Name..."
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Customer Origin</label>
                                            <Input
                                                value={formData.customerBankName}
                                                onChange={(e) => updateField('customerBankName', e.target.value)}
                                                placeholder="Customer Bank..."
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Receipt Ledger Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Allocation Ledger</span>
                            </div>
                            <div className="p-0">
                                <Table
                                    columns={columns}
                                    dataSource={data}
                                    pagination={false}
                                    className="premium-monitor-table"
                                    size="small"
                                    locale={{
                                        emptyText: (
                                            <div className="py-6 flex flex-col items-center gap-2 opacity-50">
                                                <AlertCircle size={24} className="text-slate-300" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">No Allocation Entries</span>
                                            </div>
                                        )
                                    }}
                                />
                            </div>
                        </motion.div>

                        {/* Administrative Annotation */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Administrative Annotation</span>
                            </div>
                            <div className="p-1">
                                <TextArea
                                    value={formData.narration}
                                    onChange={(e) => updateField('narration', e.target.value)}
                                    placeholder="Enter narration details, authorization codes, or operational remarks..."
                                    rows={2}
                                    className="bg-white border-none text-[11px] font-bold p-3 resize-none focus:shadow-none inset-shadow-input rounded-lg"
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Financial Receipting Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Period: {formData.selectedMonth}-{formData.selectedYear}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Secure Gateway
                    </div>
                </div>

                {/* Member Lookup Modal */}
                <Modal
                    open={showLookupModal}
                    onCancel={() => setShowLookupModal(false)}
                    footer={null}
                    width={800}
                    centered
                    closable={false}
                    className="premium-lookup-modal"
                    styles={{ body: { padding: 0 } }}
                >
                    <MemberLookup
                        isModal
                        onClose={() => setShowLookupModal(false)}
                        onSelect={(member) => {
                            updateField('memberNo', member.memberNo);
                            setShowLookupModal(false);
                        }}
                    />
                </Modal>
            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
          border-color: #6366f1 !important;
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

        .premium-lookup-modal .ant-modal-content {
            border-radius: 20px !important;
            overflow: hidden !important;
            border: 1px solid rgba(255,255,255,0.1) !important;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ReceiptForm;
