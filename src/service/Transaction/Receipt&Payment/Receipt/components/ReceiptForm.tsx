// components/ReceiptForm.tsx

import React, { useState } from 'react';
import { ConfigProvider, Input, Select, Table, Radio, Modal, Spin } from 'antd';
import {
    Receipt, Save, RotateCcw, X, ShieldCheck, Building2,
    Hash, Users, Search, Plus, Trash2, FileText,
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import { ReceiptHookReturn, ReceiptRow } from '../interfaces/ReceiptInterfaces';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;
const { TextArea } = Input;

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

    const labelCls = "text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1";
    const inputCls = "h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white";

    const onMemberSelected = (member: any) => {
        const memberNo = String(member.memberNo || member.mbno || '');
        const memberName = member.memberName || member.fullname || '';
        const officeNo = member.officeNo?.toString() || '';
        handleMemberSelect(memberNo, { memberNo, memberName, officeNo });
        setShowLookup(false);
    };

    const columns = [
        {
            title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Code</span>,
            dataIndex: 'code', key: 'code', width: '18%',
            render: (text: string, record: ReceiptRow) => (
                <Input value={text}
                    onChange={e => {
                        const code = e.target.value.toUpperCase();
                        updateRow(record.id, 'code', code);
                        if (HEAD_CODES[code]) updateRow(record.id, 'accType', HEAD_CODES[code]);
                    }}
                    placeholder="e.g. A1002"
                    className="h-7 bg-slate-50 border-slate-100 rounded text-[10px] font-mono font-bold text-slate-700 focus:bg-white" />
            ),
        },
        {
            title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Name</span>,
            dataIndex: 'description', key: 'description', width: '37%',
            render: (text: string, record: ReceiptRow) => (
                <Input value={text}
                    onChange={e => updateRow(record.id, 'description', e.target.value)}
                    placeholder="Description..."
                    className="h-7 bg-slate-50 border-slate-100 rounded text-[10px] font-bold focus:bg-white" />
            ),
        },
        {
            title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Amount</span>,
            dataIndex: 'amount', key: 'amount', width: '22%',
            render: (text: string, record: ReceiptRow) => (
                <Input type="number" value={text}
                    onChange={e => updateRow(record.id, 'amount', e.target.value)}
                    placeholder="0.00"
                    className="h-7 bg-emerald-50/20 border-emerald-100 rounded text-[10px] font-black text-emerald-700 text-right pr-2 focus:bg-white" />
            ),
        },
        {
            title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">RD Sr.No</span>,
            dataIndex: 'rdSrNo', key: 'rdSrNo', width: '18%',
            render: (text: string, record: ReceiptRow) => (
                <Input value={text}
                    onChange={e => updateRow(record.id, 'rdSrNo', e.target.value)}
                    placeholder="RD ref..."
                    className="h-7 bg-slate-50 border-slate-100 rounded text-[10px] font-mono text-slate-500 focus:bg-white" />
            ),
        },
        {
            title: '', key: 'action', width: '5%', align: 'center' as const,
            render: (_: any, record: ReceiptRow) => (
                <button onClick={() => removeRow(record.id)}
                    className="p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors">
                    <Trash2 size={12} />
                </button>
            ),
        },
    ];

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Receipt size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Receipt</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> CR(vchr_type=R) + DR bank(vchr_type=P)
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleCancel} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Clear
                        </button>
                        <button onClick={handleSave} disabled={isLoading}
                            className={`h-7 px-4 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest shadow-lg ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            style={{ backgroundColor: themeState.accentColor }}>
                            {isLoading ? <RotateCcw size={12} className="animate-spin" /> : <Save size={12} />}
                            {isLoading ? 'Saving...' : 'Save'}
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-3 pb-4">

                        {/* Success banner */}
                        {lastSaved && (
                            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                                className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                    <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600 shrink-0"><Save size={16} /></div>
                                    <div>
                                        <div className="text-[10px] font-black text-emerald-700 uppercase tracking-widest mb-1">Receipt Saved Successfully</div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-1 mt-2">
                                            <div><div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Voucher No</div><div className="text-[13px] font-black text-emerald-800">{lastSaved.voucherNo}</div></div>
                                            <div><div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Member</div><div className="text-[11px] font-bold text-emerald-800">{lastSaved.memberNo}</div></div>
                                            {lastSaved.memberName && <div><div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Name</div><div className="text-[11px] font-bold text-emerald-800">{lastSaved.memberName}</div></div>}
                                            <div><div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Total Amount</div><div className="text-[13px] font-black text-emerald-800">₹{lastSaved.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div></div>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={handleCancel} className="text-[9px] font-black text-emerald-600 hover:text-emerald-800 uppercase tracking-widest flex items-center gap-1 shrink-0 ml-4">
                                    <RotateCcw size={11} /> New Entry
                                </button>
                            </motion.div>
                        )}

                        {/* Row 1: Receipt type + Month + Year */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                            <div className="flex items-center justify-between flex-wrap gap-4">
                                <Radio.Group value={formData.receiptType} onChange={e => updateField('receiptType', e.target.value)} className="flex gap-4">
                                    <Radio value="receipt" className="text-[11px] font-bold text-slate-700">Receipt</Radio>
                                    <Radio value="general" className="text-[11px] font-bold text-slate-700">General Receipt</Radio>
                                    <Radio value="demand" className="text-[11px] font-bold text-slate-700">Demand Receipt</Radio>
                                </Radio.Group>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2">
                                        <label className={labelCls}>Month</label>
                                        <Select value={formData.month} onChange={v => updateField('month', v)} className="w-20 h-8 rcpt-select">
                                            {MONTHS.map(m => <Option key={m} value={m}>{m}</Option>)}
                                        </Select>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className={labelCls}>Year</label>
                                        <Select value={formData.year} onChange={v => updateField('year', v)} className="w-24 h-8 rcpt-select">
                                            {Array.from({ length: 10 }, (_, i) => (dayjs().year() - 2 + i).toString()).map(y => (
                                                <Option key={y} value={y}>{y}</Option>
                                            ))}
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Row 2: Member No + Loan Balances (only for Receipt type) */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                            <div className={`grid grid-cols-1 gap-4 ${formData.receiptType === 'receipt' ? 'md:grid-cols-2' : ''}`}>
                                {/* Left: Member + Office */}
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <label className={labelCls}>Member No <span className="text-rose-500">*</span> <span className="normal-case font-normal text-slate-400">(For List Press PgUp Key)</span></label>
                                        <div className="flex gap-1.5">
                                            <div className="relative flex-1 group">
                                                <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                                <Input
                                                    value={formData.memberNo}
                                                    onChange={e => updateField('memberNo', e.target.value)}
                                                    onKeyDown={e => { if (e.key === 'PageUp' && formData.receiptType !== 'general') { e.preventDefault(); setShowLookup(true); } }}
                                                    placeholder={formData.receiptType === 'general' ? '0' : 'Enter member no...'}
                                                    disabled={formData.receiptType === 'general'}
                                                    className={`h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white ${formData.receiptType === 'general' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                />
                                            </div>
                                            <button
                                                onClick={() => formData.receiptType !== 'general' && setShowLookup(true)}
                                                disabled={formData.receiptType === 'general'}
                                                className={`h-8 w-8 rounded-lg flex items-center justify-center transition-all active:scale-90 flex-shrink-0 ${formData.receiptType === 'general' ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-400'}`}>
                                                <Search size={14} />
                                            </button>
                                        </div>
                                        {isLoadingMember && <div className="flex items-center gap-1 mt-0.5"><Spin size="small" /><span className="text-[10px] text-slate-400">Loading member...</span></div>}
                                        {formData.memberName && !isLoadingMember && formData.receiptType !== 'general' && (
                                            <div className="flex items-center gap-1 mt-0.5">
                                                <Users size={10} className="text-indigo-400" />
                                                <span className="text-[12px] font-black text-indigo-700">{formData.memberName}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Office <span className="text-rose-500">*</span></label>
                                        <Input value={formData.officeNo}
                                            onChange={e => updateField('officeNo', e.target.value)}
                                            placeholder="Office No..."
                                            className={inputCls} />
                                    </div>
                                </div>

                                {/* Right: Loan Balances — only for Receipt type */}
                                {formData.receiptType === 'receipt' && (
                                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                                        <div className="space-y-1.5">
                                            {[
                                                { label: 'RLN Bal / Intt', bal: formData.rlnBal, intt: formData.rlnIntt },
                                                { label: 'ELN Bal / Intt', bal: formData.elnBal, intt: formData.elnIntt },
                                                { label: 'FLN Bal / Intt', bal: formData.flnBal, intt: formData.flnIntt },
                                            ].map(item => (
                                                <div key={item.label} className="flex items-center justify-between">
                                                    <span className="text-[10px] font-bold text-slate-500 w-28">{item.label}</span>
                                                    <span className={`text-[11px] font-black w-20 text-right ${item.bal > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                                        {item.bal.toFixed(2)}
                                                    </span>
                                                    <span className={`text-[11px] font-black w-20 text-right ${item.intt > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                                        {item.intt.toFixed(2)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Row 3: Mode of Payment + Actual Amount + Bank Bal + Cheque Details */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
                            <div className="flex items-center gap-6 flex-wrap">
                                <div className="space-y-1">
                                    <label className={labelCls}>Mode Of Payment</label>
                                    <Radio.Group value={formData.modeOfPay} onChange={e => updateField('modeOfPay', e.target.value)} className="flex gap-4">
                                        <Radio value="cash" className="text-[11px] font-bold text-slate-700">CASH</Radio>
                                        <Radio value="bank" className="text-[11px] font-bold text-slate-700">BANK</Radio>
                                    </Radio.Group>
                                </div>
                                <div className="flex items-center gap-6 ml-auto">
                                    <div className="text-right">
                                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Actual Amount</div>
                                        <div className="text-[14px] font-black text-indigo-700">{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bank Bal</div>
                                        <div className="text-[14px] font-black text-slate-500">{formData.bankBal}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Cheque Details — always visible, disabled when CASH */}
                            <div className="border border-slate-100 rounded-lg p-3 bg-slate-50/50">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Cheque Details</div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <div className="space-y-1">
                                        <label className={labelCls}>Date</label>
                                        <Input value={formData.chequeDate ? dayjs(formData.chequeDate).format('DD-MMM-YYYY') : ''}
                                            readOnly className={`${inputCls} bg-slate-100`} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Cheque No</label>
                                        <Input value={formData.chequeNo}
                                            onChange={e => updateField('chequeNo', e.target.value)}
                                            placeholder="Cheque No..."
                                            disabled={formData.modeOfPay !== 'bank'}
                                            className={inputCls} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Bank</label>
                                        <Select value={formData.bankCode || undefined} onChange={v => updateField('bankCode', v)}
                                            className="w-full h-8 rcpt-select" showSearch optionFilterProp="children"
                                            disabled={formData.modeOfPay !== 'bank'}>
                                            {bankHeads.map(b => (
                                                <Option key={b.code} value={b.code}>{b.code} — {b.name}</Option>
                                            ))}
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Customer's Bank Name</label>
                                        <Input value={formData.customerBankName}
                                            onChange={e => updateField('customerBankName', e.target.value)}
                                            placeholder="Customer bank..."
                                            disabled={formData.modeOfPay !== 'bank'}
                                            className={inputCls} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Grid */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <FileText size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Receipt Breakdown</span>
                                </div>
                                <button onClick={addRow}
                                    className="h-7 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[9px] font-black flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                                    <Plus size={12} /> Add Row
                                </button>
                            </div>
                            <div className="p-1">
                                <Table columns={columns} dataSource={formData.rows} pagination={false}
                                    size="small" className="rcpt-table" rowKey="id" scroll={{ y: 180 }}
                                    locale={{ emptyText: <span className="text-[10px] text-slate-400 py-4 block text-center">Click "Add Row" to add receipt entries</span> }} />
                            </div>
                        </motion.div>

                        {/* Narration */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100">
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Narration</span>
                            </div>
                            <div className="p-2">
                                <TextArea value={formData.narration}
                                    onChange={e => updateField('narration', e.target.value)}
                                    placeholder="Enter narration..."
                                    rows={2}
                                    className="bg-white border-none text-[11px] font-bold resize-none focus:shadow-none" />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Receipt</span>
                        {formData.memberName && (
                            <>
                                <div className="w-px h-3 bg-slate-200" />
                                <span className="text-[8px] font-bold text-slate-400">{formData.memberName}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <ShieldCheck size={12} />
                        <span className="text-[8px] font-black uppercase tracking-widest">CR(R) + DR(P) → ledger</span>
                    </div>
                </div>

            </div>

            {/* Member Lookup Modal */}
            <Modal open={showLookup} onCancel={() => setShowLookup(false)} footer={null}
                width={900} centered styles={{ body: { padding: 0 } }} destroyOnClose>
                <MemberLookup isModal={true} onSelect={onMemberSelected} onClose={() => setShowLookup(false)} />
            </Modal>

            <style>{`
        .rcpt-select .ant-select-selector {
          background-color: #f8fafc !important; border: 1px solid #f1f5f9 !important;
          height: 32px !important; display: flex !important; align-items: center !important;
          border-radius: 8px !important; font-weight: 700 !important; font-size: 11px !important; color: #334155 !important;
        }
        .rcpt-select.ant-select-focused .ant-select-selector { background-color: white !important; border-color: #6366f1 !important; box-shadow: none !important; }
        .rcpt-table .ant-table-thead > tr > th { background: #f8fafc !important; padding: 8px 12px !important; border-bottom: 2px solid #f1f5f9 !important; }
        .rcpt-table .ant-table-tbody > tr > td { padding: 4px 8px !important; border-bottom: 1px solid #f1f5f9 !important; }
        .ant-input:focus { box-shadow: none !important; }
        input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>
        </ConfigProvider>
    );
};

export default ReceiptForm;
