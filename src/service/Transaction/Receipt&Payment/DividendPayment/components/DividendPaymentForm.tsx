// components/DividendPaymentForm.tsx

import React from 'react';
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
    Banknote,
    RotateCcw,
    X,
    ShieldCheck,
    Building2,
    CreditCard,
    User,
    Wallet,
    Landmark,
    Percent,
    FileText,
    PieChart,
    DollarSign,
    Search
} from 'lucide-react';
import { motion } from 'framer-motion';
import { DividendPaymentHookReturn } from '../interface/DividendPaymentInterfaces';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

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

    const columns = [
        {
            title: 'Warrant Reference',
            dataIndex: 'wrNo',
            key: 'wrNo',
            width: '25%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-700">{text}</span>
        },
        {
            title: 'Current Balance',
            dataIndex: 'balance',
            key: 'balance',
            width: '25%',
            align: 'right' as const,
            render: (balance: number) => <span className="text-[10px] font-mono font-medium text-slate-600">₹{balance.toFixed(2)}</span>
        },
        {
            title: 'Rate (%)',
            dataIndex: 'rate',
            key: 'rate',
            width: '25%',
            align: 'right' as const,
            render: (rate: number) => <span className="text-[10px] font-mono font-medium text-indigo-600">{rate.toFixed(2)}%</span>
        },
        {
            title: 'Dividend Payout',
            dataIndex: 'dividend',
            key: 'dividend',
            width: '25%',
            align: 'right' as const,
            render: (dividend: number) => <span className="text-[10px] font-black text-emerald-600">₹{dividend.toFixed(2)}</span>
        },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#10b981', // Emerald primary
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-emerald-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-emerald-600 p-1.5 rounded-lg text-white shadow-lg shadow-emerald-600/20">
                            <PieChart size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Dividend Distribution</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-emerald-400" /> Shareholder Value Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-emerald-600/20">
                            <Banknote size={12} /> Disburse Dividend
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

                        {/* Identity & Core Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Identity Block */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <User size={12} className="text-emerald-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Beneficiary Attribution</span>
                                </div>
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Identification</label>
                                        <div className="relative group flex gap-2">
                                            <div className="relative flex-1">
                                                <CreditCard size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                                <Input
                                                    value={formData.memberNo}
                                                    onChange={(e) => updateField('memberNo', e.target.value)}
                                                    placeholder="Membership No..."
                                                    className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                                    disabled={isLoading}
                                                />
                                                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] font-black bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded">
                                                    PGUP
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => setShowLookupModal(true)}
                                                className="h-8 w-8 bg-indigo-50 hover:bg-indigo-100 text-indigo-500 rounded-lg flex items-center justify-center transition-all active:scale-95 border border-indigo-100"
                                            >
                                                <Search size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Organizational Unit</label>
                                        <div className="relative group">
                                            <Building2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                            <Input
                                                value={formData.subDivision}
                                                onChange={(e) => updateField('subDivision', e.target.value)}
                                                placeholder="Sub-Division / Unit..."
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Financial Context */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <Wallet size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Liquidity Status</span>
                                </div>
                                <div className="p-3 flex-1 flex flex-col justify-center">
                                    <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100/50 flex items-center justify-between">
                                        <div>
                                            <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest block mb-1">Bank Liquidity</span>
                                            <div className="text-xl font-black text-emerald-700 tracking-tight leading-none">₹{bankBalance.toFixed(2)}</div>
                                        </div>
                                        <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                                            <Landmark size={16} />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Payment & Settlement Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Banknote size={12} className="text-emerald-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Disbursement Protocol</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

                                {/* Payment Mode Selector */}
                                <div className="lg:col-span-1 space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Settlement Instrument</label>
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

                                {/* Payout Display */}
                                <div className="lg:col-span-3">
                                    <div className="px-5 py-3 bg-indigo-50 rounded-lg border border-indigo-100 flex items-center justify-between">
                                        <div>
                                            <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">Total Payout Amount</div>
                                            <div className="text-2xl font-black text-indigo-700 tracking-tight leading-none">
                                                ₹{actualAmount.toFixed(2)}
                                                <span className="text-lg text-indigo-400 ml-1 font-bold">INR</span>
                                            </div>
                                        </div>
                                        <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-500">
                                            <DollarSign size={24} />
                                        </div>
                                    </div>
                                </div>

                                {/* Bank Details (Conditional) */}
                                {formData.paymentMode === 'bank' && (
                                    <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Instrument Date</label>
                                            <DatePicker
                                                value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                onChange={(date) => updateField('chequeDate', date)}
                                                className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                                format="DD-MMM-YYYY"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Cheque / Ref No.</label>
                                            <Input
                                                value={formData.chequeNo}
                                                onChange={(e) => updateField('chequeNo', e.target.value)}
                                                placeholder="CHQ-000000"
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Designated Bank</label>
                                            <Select
                                                value={formData.bankName}
                                                onChange={(val) => updateField('bankName', val)}
                                                className="w-full h-8 custom-select-premium"
                                                placeholder="Select Bank"
                                            >
                                                <Option value="sbi">State Bank of India</Option>
                                                <Option value="hdfc">HDFC Bank</Option>
                                                <Option value="icici">ICICI Bank</Option>
                                            </Select>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Dividend Ledger Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Percent size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Dividend Calculation Ledger</span>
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
                                            <div className="py-8 flex flex-col items-center gap-2 opacity-50">
                                                <PieChart size={24} className="text-slate-300" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">No Dividend Records</span>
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
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Shareholder Services Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: {formData.paymentMode.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Secure Distribution
                    </div>
                </div>
            </div>

            <Modal
                open={showLookupModal}
                onCancel={() => setShowLookupModal(false)}
                footer={null}
                width={900}
                centered
                destroyOnClose
                className="premium-lookup-modal"
                styles={{ content: { padding: 0, borderRadius: 16, overflow: 'hidden' } }}
            >
                <MemberLookup
                    isModal={true}
                    onClose={() => setShowLookupModal(false)}
                    onSelect={(member) => {
                        updateField('memberNo', member.memberNo.toString());
                        setShowLookupModal(false);
                    }}
                />
            </Modal>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
          border-color: #10b981 !important;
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

export default DividendPaymentForm;
