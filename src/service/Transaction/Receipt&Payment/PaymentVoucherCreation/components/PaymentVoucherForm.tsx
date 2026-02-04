import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Radio,
    Spin,
    Tooltip,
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
    FileText,
    Plus,
    Trash2,
    Search,
    Info,
    ArrowRight
} from 'lucide-react';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PaymentVoucherHookReturn, RowData } from '../interface/PaymentVoucherInterfaces';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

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
    handleExit,
    loading,
    pendingVouchers
}) => {
    const [showLookup, setShowLookup] = useState(false);

    const handleMemberLookup = () => {
        setShowLookup(true);
    };

    const handleMemberSelect = (member: any) => {
        updateFormData('memberNo', member.memberNo);
        updateFormData('memberName', member.memberName || member.name);
        // Optionally pre-fill office No if available
        if (member.officeNo) {
            updateFormData('officeNo', member.officeNo.toString());
        }
        setShowLookup(false);
    };

    const columns = [
        {
            title: 'Allocation Code',
            dataIndex: 'code',
            key: 'code',
            width: '15%',
            render: (text: string, record: RowData) => (
                <Input
                    value={text}
                    onChange={(e) => updateRow(record.id, 'code', e.target.value.toUpperCase())}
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
            title: 'RD Sr.No',
            dataIndex: 'rdSrNo',
            key: 'rdSrNo',
            width: '20%',
            render: (text: string, record: RowData) => (
                <Input
                    value={text}
                    onChange={(e) => updateRow(record.id, 'rdSrNo', e.target.value)}
                    placeholder="RD Ref..."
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

                {/* Compact Premium Header */}
                <div className="bg-slate-900 px-4 py-2.5 flex items-center justify-between z-10 shrink-0 shadow-xl border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-500/20">
                            <Receipt size={18} />
                        </div>
                        <div>
                            <h1 className="text-[12px] font-black text-white tracking-widest leading-none uppercase">Payment Voucher Protocol</h1>
                            <div className="flex items-center gap-1.5 mt-1 text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={10} className="text-indigo-400" /> Operational Integrity Module
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleClear}
                            disabled={loading}
                            className="h-8 px-4 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest disabled:opacity-50"
                        >
                            <RotateCcw size={14} /> Reset
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="h-8 px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/30"
                        >
                            {loading ? <Spin size="small" className="brightness-0 invert" /> : <Save size={14} />}
                            Commit Transaction
                        </button>
                        <div className="h-5 w-px bg-slate-700 mx-2" />
                        <button
                            onClick={handleExit}
                            className="h-8 px-4 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-xl text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
                        >
                            <X size={14} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-4 bg-slate-50/50">
                    <div className="max-w-6xl mx-auto space-y-4 pb-10">

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

                            {/* Left Core Matrix */}
                            <div className="lg:col-span-8 space-y-4">

                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
                                >
                                    <div className="bg-slate-50/80 px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Building2 size={13} className="text-indigo-600" />
                                            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Protocol Attributes</span>
                                        </div>
                                        <div className="flex items-center gap-2 bg-indigo-100/50 px-2 py-1 rounded-lg">
                                            <Calendar size={12} className="text-indigo-600" />
                                            <span className="text-[10px] font-black text-indigo-700 uppercase tracking-tight">{formData.transDate}</span>
                                        </div>
                                    </div>
                                    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Voucher Series</label>
                                            <Select
                                                value={formData.voucherNo}
                                                onChange={(val) => updateFormData('voucherNo', val)}
                                                placeholder="Select Voucher"
                                                className="w-full h-9 custom-select-premium"
                                                suffixIcon={<Hash size={14} className="text-slate-400" />}
                                                showSearch
                                                optionFilterProp="children"
                                                allowClear
                                            >
                                                {pendingVouchers && pendingVouchers.map(v => (
                                                    <Option key={v.voucherNo} value={v.voucherNo}>
                                                        {v.voucherNo} - {v.memberName} (₹{v.amount})
                                                    </Option>
                                                ))}
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Modality</label>
                                            <div className="h-9 bg-slate-50 border border-slate-100 rounded-xl p-1 flex items-center">
                                                <Radio.Group
                                                    value={formData.paymentType}
                                                    onChange={(e) => updateFormData('paymentType', e.target.value)}
                                                    className="flex w-full"
                                                >
                                                    <Radio value="payment" className="flex-1 text-[10px] font-black text-slate-600 text-center">
                                                        PAYMENT
                                                    </Radio>
                                                    <Radio value="general" className="flex-1 text-[10px] font-black text-slate-600 text-center">
                                                        GENERAL PAYMENT
                                                    </Radio>
                                                </Radio.Group>
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Office Designation *</label>
                                            <div className="relative group">
                                                <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                                <Input
                                                    value={formData.officeNo}
                                                    onChange={(e) => updateFormData('officeNo', e.target.value)}
                                                    placeholder="Office ID..."
                                                    className="h-9 pl-10 bg-slate-50 border-slate-100 rounded-xl text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[350px]"
                                >
                                    <div className="bg-slate-50/80 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <FileText size={13} className="text-indigo-600" />
                                            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Transaction Ledger</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">
                                                <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Total Amount</span>
                                                <span className="text-[12px] font-black text-indigo-700 tracking-tight">{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                            </div>
                                            <button
                                                onClick={addRow}
                                                className="h-7 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-emerald-600/20"
                                            >
                                                <Plus size={14} /> Add Breakup
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-0 flex-1 relative">
                                        <Table
                                            columns={columns}
                                            dataSource={rows}
                                            pagination={false}
                                            className="premium-ledger-table"
                                            size="middle"
                                            rowKey="id"
                                            scroll={{ y: 250 }}
                                            locale={{
                                                emptyText: (
                                                    <div className="py-20 flex flex-col items-center gap-3 opacity-30">
                                                        <div className="bg-slate-100 p-4 rounded-full">
                                                            <FileText size={40} className="text-slate-400" />
                                                        </div>
                                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Matrix Awaiting Input</span>
                                                    </div>
                                                )
                                            }}
                                        />
                                    </div>
                                </motion.div>
                            </div>

                            {/* Right Entity Matrix */}
                            <div className="lg:col-span-4 space-y-4">

                                <motion.div
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="bg-indigo-900 border border-indigo-800 rounded-2xl shadow-xl p-6 text-white relative overflow-hidden group"
                                >
                                    <div className="absolute -right-4 -top-4 text-white/5 group-hover:text-white/10 transition-colors pointer-events-none">
                                        <ShieldCheck size={120} />
                                    </div>
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="bg-white/10 p-1.5 rounded-lg border border-white/20">
                                                <User size={14} className="text-indigo-200" />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Entity Profiling</span>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-1.5">
                                                <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-1">Member Identification</label>
                                                <div className="flex gap-2">
                                                    <div className="relative flex-1 group/input">
                                                        <CreditCard size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 group-focus-within/input:text-white transition-colors" />
                                                        <Input
                                                            value={formData.memberNo}
                                                            onChange={(e) => updateFormData('memberNo', e.target.value)}
                                                            placeholder="Member ID"
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'PageUp') handleMemberLookup();
                                                            }}
                                                            className="h-10 pl-10 bg-white/5 border-white/10 rounded-xl text-[12px] font-black text-white placeholder:text-indigo-400/50 focus:bg-white/10 focus:border-indigo-400 transition-all"
                                                        />
                                                    </div>
                                                    <Tooltip title="Member Lookup (PgUp)">
                                                        <button
                                                            onClick={handleMemberLookup}
                                                            className="w-10 h-10 bg-indigo-500 hover:bg-white text-white hover:text-indigo-900 rounded-xl flex items-center justify-center transition-all transform active:scale-95 shadow-lg border border-indigo-400/30"
                                                        >
                                                            <Search size={18} />
                                                        </button>
                                                    </Tooltip>
                                                </div>
                                            </div>

                                            <AnimatePresence>
                                                {formData.memberName ? (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="pt-2"
                                                    >
                                                        <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
                                                            <div className="bg-emerald-500/20 p-2 rounded-lg border border-emerald-500/30">
                                                                <User size={16} className="text-emerald-400" />
                                                            </div>
                                                            <div>
                                                                <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">Identified Entity</div>
                                                                <div className="text-[11px] font-black text-white uppercase truncate max-w-[180px]">
                                                                    {formData.memberName}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ) : (
                                                    <div className="text-[8px] font-bold text-indigo-400/40 uppercase tracking-widest text-center pt-2">
                                                        Input Identification Primary Row
                                                    </div>
                                                )}
                                            </AnimatePresence>

                                            <div className="pt-4 border-t border-white/5">
                                                <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-3">Commitment Summary</div>
                                                <div className="bg-indigo-950/50 rounded-2xl p-4 border border-indigo-400/10">
                                                    <div className="flex justify-between items-end">
                                                        <div>
                                                            <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-1">AGGREGATE DEBIT</div>
                                                            <div className="flex items-baseline gap-1">
                                                                <span className="text-2xl font-black text-white tracking-tighter">{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                                                <span className="text-[10px] font-bold text-indigo-400">INR</span>
                                                            </div>
                                                        </div>
                                                        <div className="bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 text-emerald-400 text-[8px] font-black uppercase tracking-widest animate-pulse">
                                                            Balanced
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
                                >
                                    <div className="bg-slate-50/80 px-4 py-2 border-b border-slate-100 flex items-center gap-2">
                                        <Info size={13} className="text-indigo-600" />
                                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Protocol Narration</span>
                                    </div>
                                    <div className="p-1">
                                        <TextArea
                                            value={formData.narration}
                                            onChange={(e) => updateFormData('narration', e.target.value)}
                                            placeholder="Enter systematic remarks, authorization details or reference tags..."
                                            rows={4}
                                            className="bg-white border-none text-[12px] font-semibold p-4 resize-none focus:shadow-none placeholder:text-slate-300 text-slate-700 leading-relaxed"
                                        />
                                    </div>
                                </motion.div>

                            </div>
                        </div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0 shadow-2xl">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-tight">Active Terminal</span>
                        </div>
                        <div className="flex items-center gap-4 text-slate-400">
                            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-wider">
                                <Search size={12} className="text-slate-300" /> Key: PgUp Lookup
                            </div>
                            <div className="w-px h-3 bg-slate-200" />
                            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-wider">
                                <ArrowRight size={12} className="text-slate-300" /> Transaction Type: {formData.paymentType.toUpperCase()}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] bg-indigo-50 px-4 py-1.5 rounded-full border border-indigo-100">
                        <ShieldCheck size={14} /> End-to-End Encrypted Node
                    </div>
                </div>

                {/* Member Lookup Modal consistent with MemberMaster */}
                <Modal
                    open={showLookup}
                    onCancel={() => setShowLookup(false)}
                    footer={null}
                    width={800}
                    bodyStyle={{ padding: 0 }}
                    closable={false}
                    destroyOnClose
                    centered
                >
                    <MemberLookup
                        isModal={true}
                        onSelect={handleMemberSelect}
                        onClose={() => setShowLookup(false)}
                    />
                </Modal>
            </div>

            <style>{`
                .inset-shadow-input {
                    box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.03) !important;
                }
                
                .ant-input:focus, .ant-select-focused .ant-select-selector {
                    box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
                    border-color: #6366f1 !important;
                    background-color: #fff !important;
                }

                .custom-select-premium .ant-select-selector {
                    background-color: #f8fafc !important;
                    border: 1px solid #f1f5f9 !important;
                    height: 36px !important;
                    padding: 0 16px !important;
                    display: flex !important;
                    align-items: center !important;
                    border-radius: 12px !important;
                    font-weight: 700 !important;
                    font-size: 11px !important;
                    color: #334155 !important;
                    box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.03) !important;
                }

                .premium-ledger-table .ant-table-thead > tr > th {
                    background: #f8fafc !important;
                    color: #64748b !important;
                    font-size: 9px !important;
                    font-weight: 900 !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.15em !important;
                    border-bottom: 2px solid #f1f5f9 !important;
                    padding: 12px 16px !important;
                }

                .premium-ledger-table .ant-table-tbody > tr > td {
                    padding: 6px 16px !important;
                    border-bottom: 1px solid #f1f5f9 !important;
                    background: transparent !important;
                }

                .premium-ledger-table .ant-table-tbody > tr:hover > td {
                    background: #f9fafb !important;
                }

                .ant-radio-wrapper {
                    margin-right: 0 !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    padding: 0 4px !important;
                }
                
                .ant-radio {
                    display: none !important;
                }

                .ant-radio-wrapper-checked {
                    background-color: white !important;
                    border-radius: 8px !important;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1) !important;
                    color: #6366f1 !important;
                }

                /* Custom Scrollbar for Workspace */
                ::-webkit-scrollbar {
                    width: 6px;
                }
                ::-webkit-scrollbar-track {
                    background: transparent;
                }
                ::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 10px;
                }
                ::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
            `}</style>
        </ConfigProvider>
    );
};

export default PaymentVoucherForm;
