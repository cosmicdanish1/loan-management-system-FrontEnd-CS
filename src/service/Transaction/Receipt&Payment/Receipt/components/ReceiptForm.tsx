// components/ReceiptForm.tsx

import React, { useState, useEffect } from 'react';
import { ConfigProvider, Input, Select, Table, Radio, Modal, Spin } from 'antd';
import {
    Receipt, Save, RotateCcw, X, ShieldCheck, Building2,
    Users, Search, Plus, Trash2, FileText, Banknote,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import { ReceiptHookReturn, ReceiptRow } from '../interfaces/ReceiptInterfaces';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { apiService } from '../../../../../services/api';

const { Option } = Select;
const { TextArea } = Input;

interface HeadCode {
    code: string;
    name: string;
}

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const HEAD_CODES: Record<string, string> = {
  'A1002': 'RLN', 'A1047': 'ALN', 'I1002': 'OTH',
  'L1004': 'CD',  'L1002': 'MD',  'L1045': 'MD1',
  'L1001': 'SHR', 'I1008': 'OTH', 'I1001': 'OTH',
};

const ReceiptForm: React.FC<ReceiptHookReturn> = ({
    formData, totalAmount, bankHeads, lastSaved, isLoadingMember,
    updateField, handleMemberSelect,
    addRow, updateRow, removeRow,
    handleSave, handleCancel, handleExit,
    isLoading,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);
    const [showLookup, setShowLookup] = useState(false);
    const [headCodes, setHeadCodes] = useState<HeadCode[]>([]);
    const [loadingHeads, setLoadingHeads] = useState(false);

    // Fetch head codes on mount
    useEffect(() => {
        const fetchHeadCodes = async () => {
            setLoadingHeads(true);
            try {
                const response = await apiService.getHeadList();
                if (response.success && response.data) {
                    setHeadCodes(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch head codes:', error);
            } finally {
                setLoadingHeads(false);
            }
        };
        fetchHeadCodes();
    }, []);

    const onMemberSelected = (member: any) => {
        const memberNo = String(member.memberNo || member.mbno || '');
        const memberName = member.memberName || member.fullname || '';
        const officeNo = member.officeNo?.toString() || '';
        handleMemberSelect(memberNo, { memberNo, memberName, officeNo });
        setShowLookup(false);
    };

    const columns = [
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Code</span>,
            dataIndex: 'code', key: 'code', width: '18%',
            render: (text: string, record: ReceiptRow) => (
                <Select
                    value={text || undefined}
                    onChange={value => {
                        const selectedValue = value as string;
                        updateRow(record.id, 'code', selectedValue);
                        // Auto-populate name when code is selected
                        const selectedHead = headCodes.find(h => h.code === selectedValue);
                        if (selectedHead) {
                            updateRow(record.id, 'description', selectedHead.name);
                        }
                        // Set account type if in HEAD_CODES
                        if (selectedValue && HEAD_CODES[selectedValue]) {
                            updateRow(record.id, 'accType', HEAD_CODES[selectedValue]);
                        }
                    }}
                    placeholder="Select code..."
                    showSearch
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase()) ||
                        (option?.value ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    loading={loadingHeads}
                    className="w-full code-select-rcpt"
                    size="small"
                    options={headCodes.map(head => ({
                        value: head.code,
                        label: `${head.code} - ${head.name}`,
                    }))}
                />
            ),
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Name</span>,
            dataIndex: 'description', key: 'description', width: '37%',
            render: (text: string, record: ReceiptRow) => (
                <Input value={text}
                    onChange={e => updateRow(record.id, 'description', e.target.value)}
                    placeholder="Description..."
                    className="h-6 bg-slate-50 border-slate-200 rounded text-[9px] font-semibold text-slate-700 focus:bg-white focus:border-emerald-300" />
            ),
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Amount</span>,
            dataIndex: 'amount', key: 'amount', width: '22%',
            render: (text: string, record: ReceiptRow) => (
                <Input type="number" value={text}
                    onChange={e => updateRow(record.id, 'amount', e.target.value)}
                    placeholder="0.00"
                    className="h-6 bg-emerald-50/30 border-emerald-200 rounded text-[9px] font-black text-emerald-700 text-right pr-2 focus:bg-white focus:border-emerald-400" />
            ),
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">RD Sr.No</span>,
            dataIndex: 'rdSrNo', key: 'rdSrNo', width: '18%',
            render: (text: string, record: ReceiptRow) => (
                <Input value={text}
                    onChange={e => updateRow(record.id, 'rdSrNo', e.target.value)}
                    placeholder="RD ref..."
                    className="h-6 bg-slate-50 border-slate-200 rounded text-[9px] font-mono text-slate-600 focus:bg-white focus:border-emerald-300" />
            ),
        },
        {
            title: '', key: 'action', width: '5%', align: 'center' as const,
            render: (_: any, record: ReceiptRow) => (
                <button onClick={() => removeRow(record.id)}
                    className="p-0.5 text-rose-400 hover:text-white hover:bg-rose-500 rounded transition-all">
                    <Trash2 size={11} />
                </button>
            ),
        },
    ];

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: 6, fontSize: 11 } }}>
            <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/20 to-slate-50 font-sans selection:bg-emerald-100 overflow-hidden">

                {/* Compact Header */}
                <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-2 flex items-center justify-between z-10 shrink-0 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg text-white shadow-md" style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}>
                            <Receipt size={14} />
                        </div>
                        <div>
                            <h1 className="text-[10px] font-black text-slate-800 tracking-tight leading-none uppercase">Receipt</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-wide leading-none">
                                <ShieldCheck size={7} className="text-emerald-500" /> CR(R) + DR(P) → Ledger
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <button onClick={handleCancel} className="h-7 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
                            <RotateCcw size={10} /> Clear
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
                <div className="flex-1 overflow-auto p-2 custom-scrollbar-rcpt">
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
                                                <div className="text-[7px] font-bold text-emerald-600 uppercase tracking-wide">Voucher</div>
                                                <div className="text-[11px] font-black text-emerald-800">{lastSaved.voucherNo}</div>
                                            </div>
                                            <div>
                                                <div className="text-[7px] font-bold text-emerald-600 uppercase tracking-wide">Member</div>
                                                <div className="text-[10px] font-bold text-emerald-800">{lastSaved.memberNo}</div>
                                            </div>
                                            {lastSaved.memberName && (
                                                <div>
                                                    <div className="text-[7px] font-bold text-emerald-600 uppercase tracking-wide">Name</div>
                                                    <div className="text-[10px] font-bold text-emerald-800 max-w-[150px] truncate">{lastSaved.memberName}</div>
                                                </div>
                                            )}
                                            <div>
                                                <div className="text-[7px] font-bold text-emerald-600 uppercase tracking-wide">Amount</div>
                                                <div className="text-[11px] font-black text-emerald-800">
                                                    ₹{lastSaved.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleCancel}
                                        className="text-[8px] font-black text-emerald-600 hover:text-emerald-800 uppercase tracking-wide flex items-center gap-1 shrink-0 px-2 py-1 hover:bg-emerald-200/50 rounded transition-all"
                                    >
                                        <RotateCcw size={9} /> New
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Row 1: Receipt type + Month + Year - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="flex items-center justify-between flex-wrap gap-3">
                                <Radio.Group value={formData.receiptType} onChange={e => updateField('receiptType', e.target.value)} className="flex gap-3">
                                    <Radio value="receipt" className="text-[10px] font-bold text-slate-700">Receipt</Radio>
                                    <Radio value="general" className="text-[10px] font-bold text-slate-700">General Receipt</Radio>
                                    <Radio value="demand" className="text-[10px] font-bold text-slate-700">Demand Receipt</Radio>
                                </Radio.Group>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1">
                                        <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Month</label>
                                        <Select value={formData.month} onChange={v => updateField('month', v)} className="w-20 h-7 rcpt-select-month">
                                            {MONTHS.map(m => <Option key={m} value={m}>{m}</Option>)}
                                        </Select>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Year</label>
                                        <Select value={formData.year} onChange={v => updateField('year', v)} className="w-24 h-7 rcpt-select-month">
                                            {Array.from({ length: 10 }, (_, i) => (dayjs().year() - 2 + i).toString()).map(y => (
                                                <Option key={y} value={y}>{y}</Option>
                                            ))}
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Row 2: Member No + Loan Balances - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="grid grid-cols-12 gap-2">
                                {/* Left: Member + Office */}
                                <div className={`space-y-2 ${formData.receiptType === 'receipt' ? 'col-span-7' : 'col-span-12'}`}>
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                            <Users size={8} className="text-emerald-500" />
                                            Member No <span className="text-rose-500">*</span>
                                            <span className="ml-1 normal-case font-normal text-slate-400 text-[7px]">(PgUp for list)</span>
                                        </label>
                                        <div className="flex gap-1">
                                            <Input
                                                value={formData.memberNo}
                                                onChange={e => updateField('memberNo', e.target.value)}
                                                onKeyDown={e => { if (e.key === 'PageUp' && formData.receiptType !== 'general') { e.preventDefault(); setShowLookup(true); } }}
                                                placeholder={formData.receiptType === 'general' ? '0' : 'Enter member no...'}
                                                disabled={formData.receiptType === 'general'}
                                                className={`h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-mono font-bold text-emerald-600 focus:bg-white focus:border-emerald-300 ${formData.receiptType === 'general' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            />
                                            <button
                                                onClick={() => formData.receiptType !== 'general' && setShowLookup(true)}
                                                disabled={formData.receiptType === 'general'}
                                                className={`h-7 w-7 rounded flex items-center justify-center transition-all active:scale-90 shrink-0 ${formData.receiptType === 'general' ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-emerald-100 hover:bg-emerald-600 hover:text-white text-emerald-600'}`}
                                                title="Search (PgUp)">
                                                <Search size={12} />
                                            </button>
                                        </div>
                                        {isLoadingMember && <div className="flex items-center gap-1 mt-0.5"><Spin size="small" /><span className="text-[9px] text-slate-400">Loading member...</span></div>}
                                        {formData.memberName && !isLoadingMember && formData.receiptType !== 'general' && (
                                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1 mt-0.5 bg-emerald-50/50 px-1.5 py-0.5 rounded">
                                                <Users size={8} className="text-emerald-500" />
                                                <span className="text-[9px] font-bold text-emerald-700">{formData.memberName}</span>
                                            </motion.div>
                                        )}
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                            <Building2 size={8} className="text-slate-400" />
                                            Office <span className="text-rose-500">*</span>
                                        </label>
                                        <Input value={formData.officeNo}
                                            onChange={e => updateField('officeNo', e.target.value)}
                                            placeholder="Office No..."
                                            className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-emerald-300" />
                                    </div>
                                </div>

                                {/* Right: Loan Balances — only for Receipt type */}
                                {formData.receiptType === 'receipt' && (
                                    <div className="col-span-5 bg-slate-50 rounded-lg p-2 border border-slate-100">
                                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Loan Balances</div>
                                        <div className="space-y-1">
                                            {[
                                                { label: 'RLN Bal / Intt', bal: formData.rlnBal, intt: formData.rlnIntt },
                                                { label: 'ELN Bal / Intt', bal: formData.elnBal, intt: formData.elnIntt },
                                                { label: 'FLN Bal / Intt', bal: formData.flnBal, intt: formData.flnIntt },
                                            ].map(item => (
                                                <div key={item.label} className="flex items-center justify-between">
                                                    <span className="text-[9px] font-bold text-slate-500 w-24">{item.label}</span>
                                                    <span className={`text-[9px] font-black w-16 text-right ${item.bal > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                                        {item.bal.toFixed(2)}
                                                    </span>
                                                    <span className={`text-[9px] font-black w-16 text-right ${item.intt > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                                        {item.intt.toFixed(2)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Row 3: Mode of Payment + Actual Amount + Bank Bal + Cheque Details - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="flex items-center gap-4 flex-wrap">
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Banknote size={8} className="text-slate-400" />
                                        Mode Of Payment
                                    </label>
                                    <Radio.Group value={formData.modeOfPay} onChange={e => updateField('modeOfPay', e.target.value)} className="flex gap-3">
                                        <Radio value="cash" className="text-[10px] font-bold text-slate-700">CASH</Radio>
                                        <Radio value="bank" className="text-[10px] font-bold text-slate-700">BANK</Radio>
                                    </Radio.Group>
                                </div>
                                <div className="flex items-center gap-3 ml-auto">
                                    <div className="text-right bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                                        <div className="text-[7px] font-black text-emerald-500 uppercase tracking-wide">Actual Amount</div>
                                        <div className="text-[12px] font-black text-emerald-700">₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                                    </div>
                                    <div className="text-right bg-slate-50 px-2 py-1 rounded border border-slate-200">
                                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Bank Bal</div>
                                        <div className="text-[12px] font-black text-slate-600">{formData.bankBal}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Cheque Details — shown when BANK selected */}
                            <AnimatePresence>
                                {formData.modeOfPay === 'bank' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="border-t border-slate-200 mt-2 pt-2"
                                    >
                                        <div className="text-[7px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Cheque Details</div>
                                        <div className="grid grid-cols-4 gap-2">
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Date</label>
                                                <Input value={formData.chequeDate ? dayjs(formData.chequeDate).format('DD-MMM-YYYY') : ''}
                                                    readOnly className="h-7 bg-slate-100 border-slate-200 rounded text-[10px] font-bold" />
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Cheque No</label>
                                                <Input value={formData.chequeNo}
                                                    onChange={e => updateField('chequeNo', e.target.value)}
                                                    placeholder="Cheque No..."
                                                    className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-emerald-300" />
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Bank</label>
                                                <Select value={formData.bankCode || undefined} onChange={v => updateField('bankCode', v)}
                                                    className="w-full h-7 rcpt-select-bank" showSearch optionFilterProp="children">
                                                    {bankHeads.map(b => (
                                                        <Option key={b.code} value={b.code}>{b.code} — {b.name}</Option>
                                                    ))}
                                                </Select>
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Customer's Bank</label>
                                                <Input value={formData.customerBankName}
                                                    onChange={e => updateField('customerBankName', e.target.value)}
                                                    placeholder="Customer bank..."
                                                    className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-emerald-300" />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* Grid - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-emerald-50/30 px-2.5 py-1.5 border-b border-slate-200 flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <FileText size={11} className="text-emerald-600" />
                                    <span className="text-[8px] font-black text-slate-700 uppercase tracking-wide">Receipt Breakdown</span>
                                </div>
                                <button onClick={addRow}
                                    className="h-6 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[8px] font-black flex items-center gap-1 active:scale-95 uppercase tracking-wide shadow-sm">
                                    <Plus size={10} /> Add
                                </button>
                            </div>
                            <div className="p-1">
                                <Table columns={columns} dataSource={formData.rows} pagination={false}
                                    size="small" className="rcpt-compact-table" rowKey="id" scroll={{ y: 180 }}
                                    locale={{ emptyText: <span className="text-[9px] text-slate-400 py-3 block">Add rows above</span> }}
                                    rowClassName={(record) => record.code ? 'row-with-code' : ''} />
                            </div>
                        </motion.div>

                        {/* Narration - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-emerald-50/30 px-2.5 py-1 border-b border-slate-200">
                                <span className="text-[8px] font-black text-slate-700 uppercase tracking-wide">Narration</span>
                            </div>
                            <div className="p-1.5">
                                <TextArea value={formData.narration}
                                    onChange={e => updateField('narration', e.target.value)}
                                    placeholder="Enter narration..."
                                    rows={2}
                                    className="bg-white border-slate-200 text-[10px] font-semibold resize-none focus:border-emerald-300" />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Compact Footer */}
                <div className="px-3 py-1.5 bg-white/80 backdrop-blur-sm border-t border-slate-200/60 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            <span className="text-[8px] font-black text-slate-600 uppercase tracking-wide">Receipt</span>
                        </div>
                        {formData.memberName && (
                            <>
                                <div className="w-px h-2.5 bg-slate-200" />
                                <span className="text-[8px] font-semibold text-slate-400 max-w-[200px] truncate">{formData.memberName}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <ShieldCheck size={9} className="text-emerald-600" />
                            <span className="text-[7px] font-black text-emerald-600 uppercase tracking-wide">CR(R) + DR(P)</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* Member Lookup Modal */}
            <Modal open={showLookup} onCancel={() => setShowLookup(false)} footer={null}
                width={1000} centered styles={{ body: { padding: 0 } }} destroyOnClose
                title={<div className="flex items-center gap-2 py-1"><div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-md"><Users size={16} className="text-white" /></div><div><div className="text-sm font-black text-slate-800">Member Lookup</div><div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Select Member</div></div></div>}>
                <div className="p-2">
                    <MemberLookup isModal={true} onSelect={onMemberSelected} onClose={() => setShowLookup(false)} />
                </div>
            </Modal>

            <style>{`
        .custom-scrollbar-rcpt::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar-rcpt::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-rcpt::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #d1fae5, #a7f3d0); border-radius: 10px; }
        .custom-scrollbar-rcpt::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #a7f3d0, #6ee7b7); }
        
        .rcpt-compact-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          padding: 6px 8px !important; 
          border-bottom: 2px solid #e2e8f0 !important;
          font-weight: 800 !important;
        }
        .rcpt-compact-table .ant-table-tbody > tr > td { 
          padding: 3px 6px !important; 
          border-bottom: 1px solid #f1f5f9 !important; 
        }
        .rcpt-compact-table .ant-table-tbody > tr:hover > td {
          background: #ecfdf5 !important;
        }
        
        /* Yellowish/light green background for rows with code selected (legacy style) */
        .rcpt-compact-table .ant-table-tbody > tr.row-with-code > td {
          background: #fefce8 !important; /* Light yellow */
        }
        
        .rcpt-compact-table .ant-table-tbody > tr.row-with-code:hover > td {
          background: #fef9c3 !important; /* Slightly darker yellow on hover */
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-input-number-focused { 
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.1) !important; 
        }
        
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        
        .ant-radio-wrapper { font-size: 10px !important; }
        .ant-radio-inner { width: 14px !important; height: 14px !important; }
        .ant-radio-inner::after { width: 14px !important; height: 14px !important; top: 2px !important; left: 2px !important; }
        
        /* Code Select Dropdown Styles */
        .code-select-rcpt .ant-select-selector {
          height: 24px !important;
          min-height: 24px !important;
          padding: 0 6px !important;
          background: #f8fafc !important;
          border-color: #e2e8f0 !important;
          border-radius: 4px !important;
          font-size: 9px !important;
          font-family: 'Courier New', monospace !important;
          font-weight: 700 !important;
          color: #334155 !important;
        }
        
        .code-select-rcpt .ant-select-selection-search-input {
          height: 22px !important;
          font-size: 9px !important;
        }
        
        .code-select-rcpt .ant-select-selection-item {
          line-height: 22px !important;
          font-size: 9px !important;
          font-weight: 700 !important;
        }
        
        .code-select-rcpt .ant-select-selection-placeholder {
          line-height: 22px !important;
          font-size: 9px !important;
          color: #94a3b8 !important;
        }
        
        .code-select-rcpt:hover .ant-select-selector,
        .code-select-rcpt.ant-select-focused .ant-select-selector {
          background: white !important;
          border-color: #10b981 !important;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.1) !important;
        }
        
        .code-select-rcpt .ant-select-arrow {
          color: #94a3b8 !important;
          font-size: 10px !important;
        }
        
        /* Month/Year Select Styles */
        .rcpt-select-month .ant-select-selector {
          background: #f8fafc !important;
          border-color: #e2e8f0 !important;
          height: 28px !important;
          min-height: 28px !important;
          padding: 0 8px !important;
          border-radius: 6px !important;
          font-size: 10px !important;
          font-weight: 700 !important;
        }
        
        .rcpt-select-month .ant-select-selection-item {
          line-height: 26px !important;
          font-size: 10px !important;
        }
        
        .rcpt-select-month:hover .ant-select-selector,
        .rcpt-select-month.ant-select-focused .ant-select-selector {
          background: white !important;
          border-color: #10b981 !important;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.1) !important;
        }
        
        /* Bank Select Styles */
        .rcpt-select-bank .ant-select-selector {
          background: #f8fafc !important;
          border-color: #e2e8f0 !important;
          height: 28px !important;
          min-height: 28px !important;
          padding: 0 8px !important;
          border-radius: 6px !important;
          font-size: 10px !important;
          font-weight: 700 !important;
        }
        
        .rcpt-select-bank .ant-select-selection-item {
          line-height: 26px !important;
          font-size: 10px !important;
        }
        
        .rcpt-select-bank:hover .ant-select-selector,
        .rcpt-select-bank.ant-select-focused .ant-select-selector {
          background: white !important;
          border-color: #10b981 !important;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.1) !important;
        }
        
        /* Dropdown menu styles */
        .ant-select-dropdown {
          padding: 4px !important;
        }
        
        .ant-select-item {
          font-size: 10px !important;
          padding: 4px 8px !important;
          min-height: 28px !important;
          font-family: 'Courier New', monospace !important;
        }
        
        .ant-select-item-option-content {
          font-weight: 600 !important;
          color: #475569 !important;
        }
        
        .ant-select-item-option-selected {
          background: #d1fae5 !important;
          font-weight: 800 !important;
        }
        
        .ant-select-item-option-active {
          background: #ecfdf5 !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ReceiptForm;
