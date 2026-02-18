import React, { useState } from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Radio,
    Spin,
    Modal,
    Button
} from 'antd';
import {
    ArrowLeftRight,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    FileText,
    BadgePercent,
    Plus,
    Trash2,
    BookOpen,
    Scale,
    Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { JournalTransferHookReturn, JournalEntry } from '../interface/JournalTransferInterfaces';
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';
import { apiService } from '../../../../services/api';

const { Option } = Select;
const { TextArea } = Input;

const JournalTransferForm: React.FC<JournalTransferHookReturn> = ({
    formData,
    totalDebit,
    totalCredit,
    data,
    isLoading,
    updateField,
    updateRow,
    addRow,
    removeRow,
    handleSave,
    handleReset,
    handleExit,
}) => {
    const [showLookupModal, setShowLookupModal] = useState(false);
    const [lookupRowKey, setLookupRowKey] = useState<string | null>(null);

    const handleMemberSelect = (member: any) => {
        if (lookupRowKey) {
            updateRow(lookupRowKey, 'mbno', member.memberNo.toString());
            const fullName = `${member.firstName} ${member.lastName}`;
            updateRow(lookupRowKey, 'name', fullName);
            setShowLookupModal(false);
            setLookupRowKey(null);
        }
    };

    const fetchMemberName = async (key: string, mbno: string) => {
        if (!mbno) return;
        try {
            const res = await apiService.getMemberDetails(mbno);
            if (res.success && res.data) {
                const fullName = `${res.data.firstName} ${res.data.lastName}`;
                updateRow(key, 'name', fullName);
            } else {
                updateRow(key, 'name', 'Not Found');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const columns = [
        {
            title: <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Member No</span>,
            dataIndex: 'mbno',
            key: 'mbno',
            width: '15%',
            render: (text: string, record: JournalEntry) => (
                <div className="flex gap-1 items-center">
                    <Input
                        variant="borderless"
                        placeholder="Member No"
                        className="text-[11px] font-mono font-bold text-slate-700 p-0 flex-1"
                        value={text}
                        onChange={(e) => updateRow(record.key, 'mbno', e.target.value)}
                        onBlur={(e) => fetchMemberName(record.key, e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') fetchMemberName(record.key, (e.target as HTMLInputElement).value);
                            if (e.key === 'F2') {
                                setLookupRowKey(record.key);
                                setShowLookupModal(true);
                            }
                        }}
                    />
                    <Button
                        size="small"
                        type="text"
                        icon={<Search size={12} />}
                        className="text-slate-400 hover:text-violet-600 min-w-[20px] px-0"
                        onClick={() => {
                            setLookupRowKey(record.key);
                            setShowLookupModal(true);
                        }}
                    />
                </div>
            )
        },
        {
            title: <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Name</span>,
            dataIndex: 'name',
            key: 'name',
            width: '18%',
            render: (text: string) => (
                <span className="text-[10px] font-bold text-slate-600 truncate block max-w-[150px]" title={text}>
                    {text}
                </span>
            )
        },
        {
            title: <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">GL Code</span>,
            dataIndex: 'code',
            key: 'code',
            width: '10%',
            render: (text: string, record: JournalEntry) => (
                <Input
                    variant="borderless"
                    placeholder="Head Code"
                    className="text-[11px] font-mono font-bold text-slate-700 p-0"
                    value={text}
                    onChange={(e) => updateRow(record.key, 'code', e.target.value.toUpperCase())}
                    onBlur={(e) => updateRow(record.key, 'code', e.target.value.toUpperCase())}
                />
            )
        },
        {
            title: <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Account Name</span>,
            dataIndex: 'accountName',
            key: 'accountName',
            width: '12%',
            render: (text: string) => (
                <span className="text-[10px] font-medium text-slate-500 truncate block max-w-[120px]">
                    {text || '-'}
                </span>
            )
        },
        {
            title: <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 text-right">Debit (Dr)</span>,
            dataIndex: 'debit',
            key: 'debit',
            width: '12%',
            align: 'right' as const,
            render: (val: string, record: JournalEntry) => (
                <Input
                    variant="borderless"
                    placeholder="0.00"
                    className="text-[11px] font-black text-rose-600 p-0 text-right"
                    value={val}
                    onChange={(e) => updateRow(record.key, 'debit', e.target.value)}
                />
            )
        },
        {
            title: <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 text-right">Credit (Cr)</span>,
            dataIndex: 'credit',
            key: 'credit',
            width: '12%',
            align: 'right' as const,
            render: (val: string, record: JournalEntry) => (
                <Input
                    variant="borderless"
                    placeholder="0.00"
                    className="text-[11px] font-black text-emerald-600 p-0 text-right"
                    value={val}
                    onChange={(e) => updateRow(record.key, 'credit', e.target.value)}
                />
            )
        },
        {
            title: <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Row Narration</span>,
            dataIndex: 'narration',
            key: 'narration',
            width: '16%',
            render: (text: string, record: JournalEntry) => (
                <Input
                    variant="borderless"
                    placeholder="Line narration..."
                    className="text-[10px] font-bold text-slate-600 p-0"
                    value={text}
                    onChange={(e) => updateRow(record.key, 'narration', e.target.value)}
                />
            )
        },
        {
            title: '',
            key: 'actions',
            width: '5%',
            align: 'center' as const,
            render: (_: any, record: JournalEntry) => (
                <button
                    onClick={() => removeRow(record.key)}
                    className="text-slate-300 hover:text-rose-500 transition-colors p-1"
                >
                    <Trash2 size={14} />
                </button>
            )
        }
    ];

    const imbalance = totalDebit - totalCredit;
    const isBalanced = Math.abs(imbalance) < 0.01;

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#8b5cf6', // Violet primary for Journal
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-violet-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-violet-600 p-1.5 rounded-lg text-white shadow-lg shadow-violet-600/20">
                            <ArrowLeftRight size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Journal Transfer Console</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-violet-400" /> Double-Entry Ledger System
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleReset}
                            disabled={isLoading}
                            className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest disabled:opacity-50"
                        >
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className={`h-7 px-4 rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg ${isBalanced && totalDebit > 0
                                ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-violet-600/20'
                                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                                }`}
                        >
                            {isLoading ? <Spin size="small" className="invert" /> : <Save size={12} />}
                            {isLoading ? 'Posting...' : 'Post Entry'}
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button
                            onClick={handleExit}
                            className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest"
                        >
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3 pb-4">

                        {/* Control & Balance Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Left Panel: Transaction Controls */}
                            <motion.div
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="lg:col-span-12 xl:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <BookOpen size={12} className="text-violet-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Voucher Configuration</span>
                                </div>
                                <div className="p-4 flex flex-col md:flex-row gap-6 items-start">

                                    <div className="space-y-1 w-full md:w-auto min-w-[200px]">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Transfer Logic</label>
                                        <div className="h-8 bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center">
                                            <Radio.Group
                                                value={formData.transferType}
                                                onChange={(e) => updateField('transferType', e.target.value)}
                                                className="flex w-full"
                                            >
                                                <Radio value="headToHead" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-violet-600 transition-colors justify-center">Head-to-Head</Radio>
                                                <Radio value="memberToMember" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-violet-600 transition-colors justify-center">Member-to-Member</Radio>
                                            </Radio.Group>
                                        </div>
                                    </div>

                                    <div className="space-y-1 w-full md:w-auto flex-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Instrument / Cheque Reference</label>
                                        <div className="flex gap-2">
                                            <Input
                                                value={formData.chequeNo}
                                                onChange={(e) => updateField('chequeNo', e.target.value)}
                                                className="h-8 border-slate-200 bg-slate-50/50 focus:bg-white rounded-lg font-bold text-[11px]"
                                                placeholder="Enter instrument no"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Right Panel: Balance Monitor */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-12 xl:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Scale size={12} className={isBalanced ? "text-emerald-600" : "text-rose-600"} />
                                        <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Entry Equilibrium</span>
                                    </div>
                                    {isBalanced && totalDebit > 0 && (
                                        <div className="flex items-center gap-1 text-[8px] font-black text-emerald-500 uppercase tracking-widest leading-none">
                                            <ShieldCheck size={10} /> Validated
                                        </div>
                                    )}
                                </div>
                                <div className="px-3 py-2 grid grid-cols-2 gap-3 h-full">
                                    <div className="bg-rose-50/50 p-2.5 rounded-lg border border-rose-100/50 flex flex-col justify-center items-center">
                                        <span className="text-[8px] font-black text-rose-400 uppercase tracking-widest mb-0.5">Total Debit</span>
                                        <div className="text-lg font-black text-rose-700 tracking-tight">₹{totalDebit.toLocaleString()}</div>
                                    </div>
                                    <div className="bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100/50 flex flex-col justify-center items-center">
                                        <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">Total Credit</span>
                                        <div className="text-lg font-black text-emerald-700 tracking-tight">₹{totalCredit.toLocaleString()}</div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Journal Ledger Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden min-h-[400px] flex flex-col"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-2">
                                    <FileText size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">General Ledger Matrix</span>
                                </div>
                                <button
                                    onClick={addRow}
                                    className="flex items-center gap-1.5 text-[9px] font-black text-violet-600 hover:text-violet-500 uppercase tracking-widest transition-colors"
                                >
                                    <Plus size={12} strokeWidth={3} /> Add Journal Row
                                </button>
                            </div>
                            <div className="flex-1 p-0 overflow-hidden">
                                <Table
                                    columns={columns}
                                    dataSource={data}
                                    pagination={false}
                                    className="premium-journal-table"
                                    size="small"
                                    scroll={{ y: 340 }}
                                />
                            </div>
                            {/* Imbalance Warning Strip */}
                            <AnimatePresence>
                                {!isBalanced && (
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: 'auto' }}
                                        exit={{ height: 0 }}
                                        className="bg-rose-600 px-4 py-1 flex justify-between items-center overflow-hidden shrink-0"
                                    >
                                        <span className="text-[8px] font-black text-white uppercase tracking-[0.2em]">Transaction System Unbalanced</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-bold text-rose-100 uppercase tracking-widest">Differential:</span>
                                            <span className="text-[10px] font-black text-white">₹{Math.abs(imbalance).toLocaleString()} {imbalance > 0 ? 'Debit Heavy' : 'Credit Heavy'}</span>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* Annotation */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <BadgePercent size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">General Transaction Narrative</span>
                            </div>
                            <div className="p-4">
                                <div className="space-y-1">
                                    <TextArea
                                        value={formData.narration}
                                        onChange={(e) => updateField('narration', e.target.value)}
                                        placeholder="Briefly describe this transfer for audit purposes..."
                                        rows={2}
                                        className="bg-slate-50 border-slate-100 text-[11px] font-bold p-3 resize-none focus:bg-white inset-shadow-input rounded-lg"
                                    />
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">General Accounting Office</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Ledger Status: {isBalanced ? 'READY' : 'PENDING'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-violet-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Real-time Equilibrium Engine Active
                    </div>
                </div>

                <Modal
                    open={showLookupModal}
                    onCancel={() => setShowLookupModal(false)}
                    footer={null}
                    width={900}
                    destroyOnClose
                >
                    <MemberLookup
                        isModal={true}
                        onClose={() => setShowLookupModal(false)}
                        onSelect={handleMemberSelect}
                    />
                </Modal>
            </div>

            <style>{`
        .inset-shadow-input {
            box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
            box-shadow: none !important;
            border-color: #8b5cf6 !important;
        }

        .premium-journal-table .ant-table-thead > tr > th {
            background: #f8fafc !important;
            color: #64748b !important;
            font-size: 8px !important;
            font-weight: 900 !important;
            text-transform: uppercase !important;
            letter-spacing: 0.1em !important;
            border-bottom: 2px solid #f1f5f9 !important;
            padding: 12px 16px !important;
        }

        .premium-journal-table .ant-table-tbody > tr > td {
            padding: 8px 16px !important;
            border-bottom: 1px solid #f8fafc !important;
        }

        .premium-journal-table .ant-table-tbody > tr:hover > td {
            background: #f5f3ff !important;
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

export default JournalTransferForm;
