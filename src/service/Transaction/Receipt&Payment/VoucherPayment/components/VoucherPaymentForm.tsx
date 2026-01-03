// components/VoucherPaymentForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Radio,
    DatePicker,
    Button,
    Modal
} from 'antd';
import {
    Receipt,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    Calendar,
    CreditCard,
    User,
    Hash,
    Wallet,
    Landmark,
    CheckCircle,
    RefreshCw,
    AlertTriangle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { VoucherPaymentHookReturn, PendingVoucher } from '../interface/VoucherPaymentInterfaces';
import dayjs from 'dayjs';

const { Option } = Select;

const VoucherPaymentForm: React.FC<VoucherPaymentHookReturn> = ({
    formData,
    actualAmount,
    bankBalance,
    pendingVouchers,
    isLoadingVouchers,
    isPassModalOpen,
    selectedVoucher,
    updateField,
    fetchPendingVouchers,
    handlePassTransaction,
    confirmPassTransaction,
    closePassModal,
    handleClear,
    handleSave,
    handleExit,
    data
}) => {

    const voucherColumns = [
        {
            title: 'Voucher No',
            dataIndex: 'voucherNo',
            key: 'voucherNo',
            width: '12%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-700">{text}</span>
        },
        {
            title: 'Loan Case',
            dataIndex: 'loanCaseNo',
            key: 'loanCaseNo',
            width: '12%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-indigo-600">{text}</span>
        },
        {
            title: 'Member',
            dataIndex: 'memberName',
            key: 'memberName',
            width: '20%',
            render: (text: string) => <span className="text-[10px] font-bold text-slate-600">{text}</span>
        },
        {
            title: 'Loan Type',
            dataIndex: 'loanType',
            key: 'loanType',
            width: '10%',
            render: (text: string) => <span className="text-[10px] font-bold text-slate-500">{text}</span>
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            width: '12%',
            render: (amount: number) => <span className="text-[10px] font-black text-emerald-600">₹{amount.toLocaleString('en-IN')}</span>
        },
        {
            title: 'Mode',
            dataIndex: 'paymentMode',
            key: 'paymentMode',
            width: '10%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">{text}</span>
        },
        {
            title: 'Action',
            key: 'action',
            width: '12%',
            align: 'center' as const,
            render: (_: any, record: PendingVoucher) => (
                <button
                    onClick={() => handlePassTransaction(record)}
                    className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-[9px] font-bold shadow-sm transition-colors flex items-center gap-1 mx-auto"
                >
                    <CheckCircle size={10} /> Pass
                </button>
            ),
        },
    ];

    const paymentEntryColumns = [
        {
            title: 'Allocation Code',
            dataIndex: 'code',
            key: 'code',
            width: '20%',
        },
        {
            title: 'Description',
            dataIndex: 'name',
            key: 'name',
            width: '60%',
        },
        {
            title: 'Credit Amount',
            dataIndex: 'amount',
            key: 'amount',
            width: '20%',
            align: 'right' as const,
            render: (amount: number) => <span className="font-mono text-emerald-600">₹{amount.toFixed(2)}</span>
        }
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
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-emerald-600 p-1.5 rounded-lg text-white shadow-lg shadow-emerald-600/20">
                            <Receipt size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Voucher Settlement</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-emerald-400" /> Transaction Fulfillment
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleClear} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                            <Save size={12} /> Commit Payment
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

                        {/* Active Transaction Monitor (Pending Vouchers) */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-emerald-50 to-indigo-50 px-4 py-2 border-b border-emerald-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <CheckCircle size={12} className="text-emerald-600" />
                                    <span className="text-[9px] font-black text-emerald-800 uppercase tracking-widest">Active Transaction Monitor</span>
                                </div>
                                <button
                                    onClick={fetchPendingVouchers}
                                    className="flex items-center gap-1.5 bg-white border border-emerald-200 px-2.5 py-1 rounded-md text-[9px] font-bold text-emerald-700 hover:bg-emerald-50 transition-colors shadow-sm"
                                >
                                    <RefreshCw size={10} className={`${isLoadingVouchers ? 'animate-spin' : ''}`} /> Refresh Feed
                                </button>
                            </div>

                            <div className="p-0">
                                <Table
                                    columns={voucherColumns}
                                    dataSource={pendingVouchers}
                                    loading={isLoadingVouchers}
                                    pagination={false}
                                    className="premium-monitor-table"
                                    size="small"
                                    scroll={{ y: 200 }}
                                    rowKey="id"
                                    locale={{
                                        emptyText: (
                                            <div className="py-8 flex flex-col items-center gap-2 opacity-50">
                                                <CheckCircle size={24} className="text-emerald-400" />
                                                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">All Transactions Cleared</span>
                                            </div>
                                        )
                                    }}
                                />
                            </div>
                        </motion.div>

                        {/* Manual Entry Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Identity & Core Details */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <User size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Transaction Identity</span>
                                </div>
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Voucher Reference</label>
                                        <Select
                                            value={formData.voucherNo}
                                            onChange={(val) => updateField('voucherNo', val)}
                                            placeholder="Select Voucher"
                                            className="w-full h-8 custom-select-premium"
                                        >
                                            <Option value="V001">Series V001</Option>
                                            <Option value="V002">Series V002</Option>
                                            <Option value="V003">Series V003</Option>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Member Identification</label>
                                        <div className="relative group">
                                            <CreditCard size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                            <Input
                                                value={formData.memberNo}
                                                onChange={(e) => updateField('memberNo', e.target.value)}
                                                placeholder="Membership No..."
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Organizational Unit</label>
                                        <div className="relative group">
                                            <Building2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.subDivision}
                                                onChange={(e) => updateField('subDivision', e.target.value)}
                                                placeholder="Unit / Sub-Division..."
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1 md:col-span-3 pt-2">
                                        <div className="px-4 py-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Transaction Modality</span>
                                            <Radio.Group
                                                value={formData.paymentType}
                                                onChange={(e) => updateField('paymentType', e.target.value)}
                                                className="flex gap-4"
                                            >
                                                <Radio value="payment" className="text-[10px] font-bold text-slate-600">Direct Payment</Radio>
                                                <Radio value="general" className="text-[10px] font-bold text-slate-600">General Ledger</Radio>
                                            </Radio.Group>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Financial Status Panel */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <Wallet size={12} className="text-emerald-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Financial Status</span>
                                </div>
                                <div className="p-4 flex-1 flex flex-col gap-3 justify-center">
                                    <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50 flex flex-col items-center justify-center">
                                        <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-1">Bank Liquidity Balance</span>
                                        <div className="text-2xl font-black text-emerald-700 tracking-tight">
                                            ₹{bankBalance.toLocaleString('en-IN')}<span className="text-sm text-emerald-400">.00</span>
                                        </div>
                                    </div>
                                    <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100/50 flex flex-col items-center justify-center">
                                        <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-1">Actual Net Payable</span>
                                        <div className="text-2xl font-black text-indigo-700 tracking-tight">
                                            ₹{actualAmount.toLocaleString('en-IN')}<span className="text-sm text-indigo-400">.00</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                        </div>

                        {/* Payment Instrument Matrix */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Landmark size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Settlement Instrument Protocol</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-4 items-end">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Instrument Mode</label>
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

                                {formData.paymentMode === 'bank' && (
                                    <>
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
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Banking Institution</label>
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
                                    </>
                                )}
                            </div>
                        </motion.div>

                        {/* Manual Entries Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Hash size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Detailed Allocation Ledger</span>
                            </div>
                            <div className="p-0">
                                <Table
                                    columns={paymentEntryColumns}
                                    dataSource={data}
                                    pagination={false}
                                    className="premium-monitor-table"
                                    size="small"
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
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Financial Settlement Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: {formData.paymentMode.toUpperCase()} Transfer
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Secure Gateway
                    </div>
                </div>
            </div>

            {/* Security Confirmation Modal */}
            <Modal
                title={
                    <div className="flex items-center gap-3 pb-2 border-b border-red-100">
                        <div className="p-1.5 bg-red-100 rounded-lg">
                            <AlertTriangle size={18} className="text-red-600" />
                        </div>
                        <div>
                            <div className="text-sm font-black text-red-900 uppercase tracking-wide">Irreversible Post Action</div>
                            <div className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Critical Security Protocol</div>
                        </div>
                    </div>
                }
                open={isPassModalOpen}
                onCancel={closePassModal}
                footer={null}
                width={550}
                centered
                maskClosable={false}
                className="premium-modal"
            >
                {selectedVoucher && (
                    <div className="pt-4 space-y-5">
                        <div className="bg-red-50/50 border border-red-100 rounded-xl p-4">
                            <p className="text-[10px] font-black text-red-800 uppercase tracking-widest mb-2 flex items-center gap-2">
                                <AlertTriangle size={10} /> Protocol Warning
                            </p>
                            <ul className="grid grid-cols-1 gap-2">
                                {['Migration to Permanent Ledger Registry', 'Cash Book Re-allocation & Balancing', 'Loan Account Activation & Locking'].map((item, idx) => (
                                    <li key={idx} className="flex items-center gap-2 text-[10px] font-bold text-red-700">
                                        <div className="w-1 h-1 rounded-full bg-red-400" /> {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-slate-50 border border-slate-100 rounded-xl overflow-hidden">
                            <div className="bg-slate-100 px-4 py-1.5 border-b border-slate-200">
                                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Transaction Snapshot</span>
                            </div>
                            <div className="p-4 grid grid-cols-2 gap-y-3 gap-x-4">
                                {[
                                    { l: 'Voucher Ref', v: selectedVoucher.voucherNo },
                                    { l: 'Loan Case', v: selectedVoucher.loanCaseNo },
                                    { l: 'Member', v: selectedVoucher.memberName, full: true },
                                    { l: 'Settlement Amt', v: `₹${selectedVoucher.amount.toLocaleString('en-IN')}`, highlight: true },
                                    { l: 'Payment Mode', v: selectedVoucher.paymentMode.toUpperCase() },
                                ].map((item: any, idx) => (
                                    <div key={idx} className={`${item.full ? 'col-span-2' : ''}`}>
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{item.l}</div>
                                        <div className={`text-xs font-bold ${item.highlight ? 'text-emerald-600 font-mono text-base' : 'text-slate-700'}`}>{item.v}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                onClick={closePassModal}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors"
                            >
                                Abort Protocol
                            </button>
                            <button
                                onClick={confirmPassTransaction}
                                className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-600/20 flex items-center gap-2 transition-all transform active:scale-95"
                            >
                                <ShieldCheck size={12} /> Confirm & Post
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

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

        .ant-modal-content {
           border-radius: 16px !important;
           padding: 0 !important;
           overflow: hidden !important;
        }
        .premium-modal .ant-modal-header {
           background: transparent !important;
           padding: 16px 20px !important;
           margin: 0 !important;
        }
        .premium-modal .ant-modal-body {
           padding: 0 20px 20px !important;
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

export default VoucherPaymentForm;
