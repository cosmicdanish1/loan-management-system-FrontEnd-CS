// components/PaymentVoucherForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Radio,
    Button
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
    FileText,
    Plus,
    Trash2,
    DollarSign,
    Briefcase
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PaymentVoucherHookReturn, RowData } from '../interface/PaymentVoucherInterfaces';

const { TextArea } = Input;
const { Option } = Select;

const PaymentVoucherForm: React.FC<PaymentVoucherHookReturn> = ({
    formData,
    rows,
    totalAmount,
    updateFormData,
    addRow,
    updateRow,
    removeRow,
    handleSave,
    handleClear,
    handleExit
}) => {

    const columns = [
        {
            title: 'Allocation Code',
            dataIndex: 'code',
            key: 'code',
            width: '15%',
            render: (text: string, record: RowData) => (
                <Input
                    value={text}
                    onChange={(e) => updateRow(record.id, 'code', e.target.value)}
                    placeholder="CODE"
                    className="h-7 bg-slate-50 border-slate-100 rounded text-[10px] font-mono font-bold text-slate-600 inset-shadow-input"
                />
            ),
        },
        {
            title: 'Description / Ledger Head',
            dataIndex: 'name',
            key: 'name',
            width: '35%',
            render: (text: string, record: RowData) => (
                <Input
                    value={text}
                    onChange={(e) => updateRow(record.id, 'name', e.target.value)}
                    placeholder="Ledger description..."
                    className="h-7 bg-slate-50 border-slate-100 rounded text-[10px] font-bold text-slate-700 inset-shadow-input"
                />
            ),
        },
        {
            title: 'Debit Amount',
            dataIndex: 'amount',
            key: 'amount',
            width: '20%',
            render: (text: string, record: RowData) => (
                <Input
                    type="number"
                    value={text}
                    onChange={(e) => updateRow(record.id, 'amount', e.target.value)}
                    placeholder="0.00"
                    className="h-7 bg-indigo-50/20 border-indigo-100 rounded text-[10px] font-black text-indigo-600 text-right pr-2 inset-shadow-input"
                />
            ),
        },
        {
            title: 'Reference (RD No)',
            dataIndex: 'rdNo',
            key: 'rdNo',
            width: '20%',
            render: (text: string, record: RowData) => (
                <Input
                    value={text}
                    onChange={(e) => updateRow(record.id, 'rdNo', e.target.value)}
                    placeholder="REF-000"
                    className="h-7 bg-slate-50 border-slate-100 rounded text-[10px] font-mono font-bold text-slate-500 inset-shadow-input"
                />
            ),
        },
        {
            title: 'Action',
            key: 'action',
            width: '10%',
            align: 'center' as const,
            render: (_, record: RowData) => (
                <button
                    onClick={() => removeRow(record.id)}
                    className="p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                >
                    <Trash2 size={13} />
                </button>
            ),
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
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-600/20">
                            <Receipt size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Payment Voucher</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Financial Operations Core
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleClear} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                            <Save size={12} /> Commit Voucher
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-5xl mx-auto space-y-3 pb-4">

                        {/* Voucher Protocol Matrix */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Receipt size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Voucher Protocol</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar size={12} className="text-slate-400" />
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-tight">{formData.transDate}</span>
                                </div>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
                                <div className="md:col-span-3 space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Voucher Reference</label>
                                    <Select
                                        value={formData.voucherNo}
                                        onChange={(val) => updateFormData('voucherNo', val)}
                                        placeholder="Select Voucher"
                                        className="w-full h-8 custom-select-premium"
                                        suffixIcon={<Hash size={12} className="text-slate-400" />}
                                    >
                                        <Option value="V001">Series V001</Option>
                                        <Option value="V002">Series V002</Option>
                                        <Option value="V003">Series V003</Option>
                                    </Select>
                                </div>
                                <div className="md:col-span-4 space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Transaction Modality</label>
                                    <div className="h-8 bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center">
                                        <Radio.Group
                                            value={formData.paymentType}
                                            onChange={(e) => updateFormData('paymentType', e.target.value)}
                                            className="flex w-full"
                                        >
                                            <Radio value="payment" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-indigo-600 transition-colors">
                                                Direct Payment
                                            </Radio>
                                            <Radio value="general" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-indigo-600 transition-colors">
                                                General Ledger
                                            </Radio>
                                        </Radio.Group>
                                    </div>
                                </div>
                                <div className="md:col-span-5 flex items-end justify-end">
                                    <div className="px-4 py-2 bg-indigo-50 rounded-lg border border-indigo-100 text-right">
                                        <div className="text-[8px] font-black uppercase tracking-widest text-indigo-400 mb-0.5">Net Debit Total</div>
                                        <div className="text-xl font-black text-indigo-700 leading-none tracking-tight">
                                            {totalAmount.toFixed(2)} <span className="text-[10px] font-bold text-indigo-400">INR</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Attribution & Entity Matrix */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <User size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Entity Attribution</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Member Identification</label>
                                    <div className="relative group">
                                        <CreditCard size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <Input
                                            value={formData.memberNo}
                                            onChange={(e) => updateFormData('memberNo', e.target.value)}
                                            placeholder="Press PgUp for List..."
                                            className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                        />
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] font-black bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded">
                                            KEY: PGUP
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Office / Branch Designation</label>
                                    <div className="relative group">
                                        <Building2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <Input
                                            value={formData.officeNo}
                                            onChange={(e) => updateFormData('officeNo', e.target.value)}
                                            placeholder="Office Code..."
                                            className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Transaction Ledger */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[250px]"
                        >
                            <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Briefcase size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest leading-none mt-0.5">Transaction Ledger</span>
                                </div>
                                <button
                                    onClick={addRow}
                                    className="h-6 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[8px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-emerald-600/20"
                                >
                                    <Plus size={10} /> Add Entry Row
                                </button>
                            </div>
                            <div className="p-0 flex-1">
                                <Table
                                    columns={columns}
                                    dataSource={rows}
                                    pagination={false}
                                    className="premium-ledger-table"
                                    size="small"
                                    rowKey="id"
                                    scroll={{ y: 200 }}
                                    locale={{
                                        emptyText: (
                                            <div className="py-8 flex flex-col items-center gap-2 opacity-40">
                                                <FileText size={24} className="text-slate-400" />
                                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Ledger Empty</span>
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
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Administrative Annotation</span>
                            </div>
                            <div className="p-1">
                                <TextArea
                                    value={formData.narration}
                                    onChange={(e) => updateFormData('narration', e.target.value)}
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
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Financial Recording Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Voucher Mode: {formData.paymentType === 'payment' ? 'Direct' : 'General'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Secure Transaction
                    </div>
                </div>
            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-input:focus, .ant-select-focused .ant-select-selector {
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

        .premium-ledger-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          color: #64748b !important;
          font-size: 8px !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 8px 8px !important;
        }

        .premium-ledger-table .ant-table-tbody > tr > td {
          padding: 4px 8px !important;
          border-bottom: 1px solid #f8fafc !important;
        }

        .ant-radio-wrapper {
           margin-right: 0 !important;
           display: flex !important;
           align-items: center !important;
           justify-content: center !important;
        }
        .ant-radio-wrapper span.ant-radio + * {
           padding-right: 0 !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default PaymentVoucherForm;
