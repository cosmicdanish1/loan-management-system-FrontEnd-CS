// components/LoanEntryForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    DatePicker,
    Select,
    Row,
    Col,
    Table,
    Button
} from 'antd';
import {
    CircleDollarSign,
    User,
    Calendar,
    DollarSign,
    Save,
    RotateCcw,
    X,
    ShieldCheck,
    Building2,
    Hash,
    Activity,
    FileText,
    TrendingUp,
    Percent,
    Clock,
    Briefcase,
    Users,
    Plus,
    Trash2,
    Scale
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import { LoanEntryHookReturn, Guarantor } from '../interface/LoanEntryInterfaces';

const { TextArea } = Input;
const { Option } = Select;

const LoanEntryForm: React.FC<LoanEntryHookReturn> = ({
    formData,
    updateField,
    addGuarantor,
    updateGuarantor,
    removeGuarantor,
    handleSave,
    handleClear,
    handleExit,
    searchMember,
    searchGuarantor,
    isSearching
}) => {

    const guarantorColumns = [
        {
            title: 'Guarantor Reference',
            dataIndex: 'memberNo',
            key: 'memberNo',
            width: '25%',
            render: (text: string, record: Guarantor) => (
                <Input
                    value={text}
                    onChange={(e) => updateGuarantor(record.id, 'memberNo', e.target.value)}
                    onBlur={(e) => searchGuarantor(record.id, e.target.value)}
                    placeholder="MEM-000"
                    className="h-8 bg-slate-50 border-slate-100 rounded text-[11px] font-mono font-black text-indigo-600 inset-shadow-input"
                />
            ),
        },
        {
            title: 'Full Legal Name',
            dataIndex: 'name',
            key: 'name',
            width: '40%',
            render: (text: string, record: Guarantor) => (
                <Input
                    value={text}
                    onChange={(e) => updateGuarantor(record.id, 'name', e.target.value)}
                    placeholder="Enter legal name..."
                    className="h-8 bg-slate-50 border-slate-100 rounded text-[11px] font-bold text-slate-700 inset-shadow-input"
                />
            ),
        },
        {
            title: 'Hierarchical Relation',
            dataIndex: 'relation',
            key: 'relation',
            width: '25%',
            render: (text: string, record: Guarantor) => (
                <Input
                    value={text}
                    onChange={(e) => updateGuarantor(record.id, 'relation', e.target.value)}
                    placeholder="Relation..."
                    className="h-8 bg-slate-50 border-slate-100 rounded text-[11px] font-bold text-slate-700 inset-shadow-input"
                />
            ),
        },
        {
            title: 'Action',
            key: 'action',
            width: '10%',
            render: (_, record: Guarantor) => (
                <button
                    onClick={() => removeGuarantor(record.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                >
                    <Trash2 size={14} />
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
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2.5">
                            <div className="bg-emerald-600 p-1.5 rounded-lg text-white shadow-lg shadow-emerald-600/20">
                                <CircleDollarSign size={16} />
                            </div>
                            <div>
                                <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Loan Registry</h1>
                                <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                    <ShieldCheck size={8} className="text-emerald-400" /> Credit Disbursement Terminal
                                </div>
                            </div>
                        </div>

                        {/* Premium Animated Tabs */}
                        <div className="flex bg-white/5 p-1 rounded-xl border border-white/5 ml-2">
                            {[
                                { id: 'entry', label: 'Protocol Entry' },
                                { id: 'search', label: 'History Archive' }
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    className={`relative px-4 h-7 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest transition-colors duration-200 z-10 ${tab.id === 'entry' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                        }`}
                                >
                                    {tab.label}
                                    {tab.id === 'entry' && (
                                        <motion.div
                                            layoutId="activeTabLoan"
                                            className="absolute inset-0 bg-indigo-600 rounded-lg -z-10 shadow-lg shadow-indigo-600/20"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleClear} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Clear Form
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                            <Save size={12} /> Commit Disbursement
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
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">

                            {/* Identity & Legal Binding */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="lg:col-span-1 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <User size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Legal Identity</span>
                                </div>
                                <div className="p-4 space-y-4 flex-1">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Member Reference</label>
                                        <div className="relative group">
                                            <Hash size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.memberNo}
                                                onChange={(e) => updateField('memberNo', e.target.value)}
                                                onBlur={(e) => searchMember(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && searchMember(formData.memberNo)}
                                                placeholder="MEM-000"
                                                className={`h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-black text-indigo-600 focus:bg-white inset-shadow-input ${isSearching ? 'animate-pulse' : ''}`}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Full Legal Signature Name</label>
                                        <div className="relative group">
                                            <Briefcase size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.memberName}
                                                onChange={(e) => updateField('memberName', e.target.value)}
                                                placeholder="Search or enter name..."
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1 pt-2">
                                        <div className="p-3 bg-indigo-50/50 rounded-lg border border-indigo-100/50">
                                            <div className="flex items-center gap-2 text-indigo-600 mb-1">
                                                <Activity size={12} />
                                                <span className="text-[8px] font-black uppercase tracking-widest">Credit Score Status</span>
                                            </div>
                                            <div className="text-[10px] font-bold text-slate-500">
                                                KYC Verified • <span className="text-emerald-600 font-black">Grade A+</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Financial Protocol Matrix */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <TrendingUp size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Financial Protocol Matrix</span>
                                </div>
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Loan Modality</label>
                                        <Select
                                            value={formData.loanType}
                                            onChange={(value) => updateField('loanType', value)}
                                            placeholder="Select Modality"
                                            className="w-full h-8 custom-select-premium"
                                        >
                                            {['Personal', 'Home', 'Vehicle', 'Education', 'Business', 'Emergency'].map(type => (
                                                <Option key={type} value={type + ' Loan'}>{type} Loan</Option>
                                            ))}
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Principal Capital</label>
                                        <div className="relative group">
                                            <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                            <Input
                                                value={formData.loanAmount}
                                                onChange={(e) => updateField('loanAmount', e.target.value)}
                                                placeholder="0.00"
                                                className="h-8 pl-9 bg-indigo-50/20 border-indigo-100 rounded-lg text-[11px] font-black text-indigo-600 focus:bg-white inset-shadow-input text-right pr-3"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Interest Yield (%)</label>
                                        <div className="relative group">
                                            <Percent size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.interestRate}
                                                onChange={(e) => updateField('interestRate', e.target.value)}
                                                placeholder="0.00"
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-black text-center text-indigo-600 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Amortization Period (M)</label>
                                        <div className="relative group">
                                            <Clock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.loanPeriod}
                                                onChange={(e) => updateField('loanPeriod', e.target.value)}
                                                placeholder="Months..."
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Deployment Date</label>
                                        <DatePicker
                                            value={formData.disbursementDate ? dayjs(formData.disbursementDate) : null}
                                            onChange={(date) => updateField('disbursementDate', date ? date.format('YYYY-MM-DD') : '')}
                                            className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                            format="DD-MMM-YYYY"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Installment Quotient</label>
                                        <div className="relative group">
                                            <Scale size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.installmentAmount}
                                                onChange={(e) => updateField('installmentAmount', e.target.value)}
                                                placeholder="0.00"
                                                className="h-8 pl-9 bg-emerald-50/20 border-emerald-100 rounded-lg text-[11px] font-black text-emerald-600 focus:bg-white inset-shadow-input text-right pr-3"
                                            />
                                        </div>
                                    </div>
                                    <div className="md:col-span-2 lg:col-span-3 space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Transactional Purpose</label>
                                        <TextArea
                                            value={formData.purpose}
                                            onChange={(e) => updateField('purpose', e.target.value)}
                                            placeholder="Describe the operational purpose for this credit dispersal..."
                                            rows={2}
                                            className="bg-slate-50 border-slate-100 text-[11px] font-bold p-3 resize-none focus:bg-white inset-shadow-input rounded-lg"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Guarantor Registry Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Users size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest leading-none mt-0.5">Guarantor Protocol Registry</span>
                                </div>
                                <button
                                    onClick={addGuarantor}
                                    className="h-6 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[8px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest"
                                >
                                    <Plus size={10} /> Register Guarantor
                                </button>
                            </div>
                            <div className="p-0">
                                <Table
                                    columns={guarantorColumns}
                                    dataSource={formData.guarantors}
                                    pagination={false}
                                    className="premium-registry-table"
                                    size="small"
                                    rowKey="id"
                                    locale={{
                                        emptyText: (
                                            <div className="py-6 flex flex-col items-center gap-2 opacity-30">
                                                <Users size={24} />
                                                <span className="text-[9px] font-black uppercase tracking-widest">No Active Guarantors</span>
                                            </div>
                                        )
                                    }}
                                />
                            </div>
                        </motion.div>

                        {/* Admin Memo */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Administrative Memo</span>
                            </div>
                            <div className="p-1">
                                <TextArea
                                    value={formData.remarks}
                                    onChange={(e) => updateField('remarks', e.target.value)}
                                    placeholder="Enter system overrides or high-level administrative context..."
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
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Credit Operations Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Security Level: Tier-A Ledger
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-emerald-600 text-[8px] font-black uppercase tracking-widest">
                            <ShieldCheck size={12} /> Encrypted Entry
                        </div>
                        <div className="text-[8px] font-bold text-slate-400 font-mono">
                            {dayjs().format('YYYY-MM-DD HH:mm:ss')}
                        </div>
                    </div>
                </div>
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

        .premium-registry-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          color: #64748b !important;
          font-size: 8px !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 8px 16px !important;
        }

        .premium-registry-table .ant-table-tbody > tr > td {
          padding: 4px 16px !important;
          border-bottom: 1px solid #f8fafc !important;
        }

        .ant-picker {
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
           border-color: #f1f5f9 !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default LoanEntryForm;
