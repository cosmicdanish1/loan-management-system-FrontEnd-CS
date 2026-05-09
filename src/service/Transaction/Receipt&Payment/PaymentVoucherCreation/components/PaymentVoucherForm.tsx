// components/PaymentVoucherForm.tsx

import React, { useState, useEffect } from 'react';
import { ConfigProvider, Input, Table, Radio, Modal, Select } from 'antd';
import {
    Receipt, Save, RotateCcw, X, ShieldCheck, Building2,
    Hash, Users, Search, Plus, Trash2, FileText, Calendar,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import { PaymentVoucherHookReturn, RowData } from '../interface/PaymentVoucherInterfaces';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { apiService } from '../../../../../services/api';

const { TextArea } = Input;

interface HeadCode {
    code: string;
    name: string;
}

const PaymentVoucherForm: React.FC<PaymentVoucherHookReturn> = ({
    formData, rows, totalAmount,
    updateField, handleMemberSelect,
    addRow, updateRow, removeRow,
    handleSave, handleClear, handleExit,
    isLoading,
    lastSaved,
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
            render: (text: string, record: RowData) => (
                <Select
                    value={text || undefined}
                    onChange={value => {
                        updateRow(record.id, 'code', value);
                        // Auto-populate name when code is selected
                        const selectedHead = headCodes.find(h => h.code === value);
                        if (selectedHead) {
                            updateRow(record.id, 'name', selectedHead.name);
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
                    className="w-full code-select"
                    size="small"
                    options={headCodes.map(head => ({
                        value: head.code,
                        label: `${head.code} - ${head.name}`,
                    }))}
                    dropdownStyle={{ fontSize: '10px' }}
                />
            ),
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Name</span>,
            dataIndex: 'name', key: 'name', width: '37%',
            render: (text: string, record: RowData) => (
                <Input value={text}
                    onChange={e => updateRow(record.id, 'name', e.target.value)}
                    placeholder="Description..."
                    className="h-6 bg-slate-50 border-slate-200 rounded text-[9px] font-semibold text-slate-700 focus:bg-white focus:border-indigo-300" />
            ),
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Amount</span>,
            dataIndex: 'amount', key: 'amount', width: '22%',
            render: (text: string, record: RowData) => (
                <Input type="number" value={text}
                    onChange={e => updateRow(record.id, 'amount', e.target.value)}
                    placeholder="0.00"
                    className="h-6 bg-indigo-50/30 border-indigo-200 rounded text-[9px] font-black text-indigo-700 text-right pr-2 focus:bg-white focus:border-indigo-400" />
            ),
        },
        {
            title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">RD Sr.No</span>,
            dataIndex: 'rdSrNo', key: 'rdSrNo', width: '18%',
            render: (text: string, record: RowData) => (
                <Input value={text}
                    onChange={e => updateRow(record.id, 'rdSrNo', e.target.value)}
                    placeholder="RD ref..."
                    className="h-6 bg-slate-50 border-slate-200 rounded text-[9px] font-mono text-slate-600 focus:bg-white focus:border-indigo-300" />
            ),
        },
        {
            title: '', key: 'action', width: '5%', align: 'center' as const,
            render: (_: any, record: RowData) => (
                <button onClick={() => removeRow(record.id)}
                    className="p-0.5 text-rose-400 hover:text-white hover:bg-rose-500 rounded transition-all">
                    <Trash2 size={11} />
                </button>
            ),
        },
    ];

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: 6, fontSize: 11 } }}>
            <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

                {/* Compact Header */}
                <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-2 flex items-center justify-between z-10 shrink-0 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg text-white shadow-md" style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}>
                            <Receipt size={14} />
                        </div>
                        <div>
                            <h1 className="text-[10px] font-black text-slate-800 tracking-tight leading-none uppercase">Payment Voucher</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-wide leading-none">
                                <ShieldCheck size={7} className="text-indigo-500" /> Ledger Entry (P)
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <button onClick={handleClear} className="h-7 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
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
                <div className="flex-1 overflow-auto p-2 custom-scrollbar">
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
                                        onClick={handleClear}
                                        className="text-[8px] font-black text-emerald-600 hover:text-emerald-800 uppercase tracking-wide flex items-center gap-1 shrink-0 px-2 py-1 hover:bg-emerald-200/50 rounded transition-all"
                                    >
                                        <RotateCcw size={9} /> New
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Compact Form Grid */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="grid grid-cols-12 gap-2 items-end">
                                {/* Voucher No */}
                                <div className="col-span-3 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Hash size={8} className="text-slate-400" />
                                        Voucher No
                                    </label>
                                    <Input value={formData.voucherNo}
                                        onChange={e => updateField('voucherNo', e.target.value)}
                                        placeholder="Auto..."
                                        className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-mono font-bold focus:bg-white focus:border-indigo-300" />
                                </div>

                                {/* Trans Date */}
                                <div className="col-span-3 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Calendar size={8} className="text-slate-400" />
                                        Trans Date
                                    </label>
                                    <div className="h-7 flex items-center px-2 bg-indigo-50/30 border border-indigo-200 rounded text-[10px] font-black text-indigo-700">
                                        {formData.transDate ? dayjs(formData.transDate).format('DD-MMM-YY') : dayjs().format('DD-MMM-YY')}
                                    </div>
                                </div>

                                {/* Payment Type */}
                                <div className="col-span-6 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5">Payment Type</label>
                                    <div className="h-7 flex items-center">
                                        <Radio.Group
                                            value={formData.paymentType}
                                            onChange={e => updateField('paymentType', e.target.value)}
                                            className="flex gap-3"
                                        >
                                            <Radio value="payment" className="text-[10px] font-bold text-slate-700">Payment</Radio>
                                            <Radio value="general" className="text-[10px] font-bold text-slate-700">General Payment</Radio>
                                        </Radio.Group>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Member Info - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2.5">
                            <div className="grid grid-cols-12 gap-2">
                                {/* Member No */}
                                <div className="col-span-7 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Users size={8} className="text-indigo-500" />
                                        Member No <span className="text-rose-500">*</span>
                                        <span className="ml-1 normal-case font-normal text-slate-400 text-[7px]">(PgUp for list)</span>
                                    </label>
                                    <div className="flex gap-1">
                                        <Input
                                            value={formData.memberNo}
                                            onChange={e => updateField('memberNo', e.target.value)}
                                            onKeyDown={e => { if (e.key === 'PageUp') { e.preventDefault(); setShowLookup(true); } }}
                                            placeholder="Enter member no..."
                                            className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-mono font-bold text-indigo-600 focus:bg-white focus:border-indigo-300"
                                        />
                                        <button onClick={() => setShowLookup(true)}
                                            className="h-7 w-7 bg-indigo-100 hover:bg-indigo-600 hover:text-white rounded flex items-center justify-center text-indigo-600 transition-all active:scale-90 shrink-0"
                                            title="Search (PgUp)">
                                            <Search size={12} />
                                        </button>
                                    </div>
                                    {formData.memberName && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1 mt-0.5 bg-indigo-50/50 px-1.5 py-0.5 rounded">
                                            <Users size={8} className="text-indigo-500" />
                                            <span className="text-[9px] font-bold text-indigo-700">{formData.memberName}</span>
                                        </motion.div>
                                    )}
                                </div>

                                {/* Office No */}
                                <div className="col-span-5 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-500 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Building2 size={8} className="text-slate-400" />
                                        Office No <span className="text-rose-500">*</span>
                                    </label>
                                    <Input value={formData.officeNo}
                                        onChange={e => updateField('officeNo', e.target.value)}
                                        placeholder="Office..."
                                        className="h-7 bg-slate-50 border-slate-200 rounded text-[10px] font-bold focus:bg-white focus:border-indigo-300" />
                                </div>
                            </div>
                        </motion.div>

                        {/* Transaction Table - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-indigo-50/30 px-2.5 py-1.5 border-b border-slate-200 flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <FileText size={11} className="text-indigo-600" />
                                    <span className="text-[8px] font-black text-slate-700 uppercase tracking-wide">Transaction Breakdown</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {totalAmount > 0 && (
                                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex items-center gap-1.5 bg-indigo-100 px-2 py-0.5 rounded border border-indigo-200">
                                            <span className="text-[7px] font-black text-indigo-500 uppercase tracking-wide">Total</span>
                                            <span className="text-[11px] font-black text-indigo-700">
                                                ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                            </span>
                                        </motion.div>
                                    )}
                                    <button onClick={addRow}
                                        className="h-6 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[8px] font-black flex items-center gap-1 active:scale-95 uppercase tracking-wide shadow-sm">
                                        <Plus size={10} /> Add
                                    </button>
                                </div>
                            </div>
                            <div className="p-1">
                                <Table
                                    columns={columns}
                                    dataSource={rows}
                                    pagination={false}
                                    size="small"
                                    className="pvc-compact-table"
                                    rowKey="id"
                                    scroll={{ y: 180 }}
                                    locale={{ emptyText: <span className="text-[9px] text-slate-400 py-3 block">Add rows above</span> }}
                                    rowClassName={(record) => record.code ? 'row-with-code' : ''}
                                />
                            </div>
                        </motion.div>

                        {/* Narration - Compact */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-indigo-50/30 px-2.5 py-1 border-b border-slate-200">
                                <span className="text-[8px] font-black text-slate-700 uppercase tracking-wide">Narration</span>
                            </div>
                            <div className="p-1.5">
                                <TextArea value={formData.narration}
                                    onChange={e => updateField('narration', e.target.value)}
                                    placeholder="Enter narration..."
                                    rows={2}
                                    className="bg-white border-slate-200 text-[10px] font-semibold resize-none focus:border-indigo-300" />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Compact Footer */}
                <div className="px-3 py-1.5 bg-white/80 backdrop-blur-sm border-t border-slate-200/60 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                            <span className="text-[8px] font-black text-slate-600 uppercase tracking-wide">Payment Voucher</span>
                        </div>
                        {formData.memberName && (
                            <>
                                <div className="w-px h-2.5 bg-slate-200" />
                                <span className="text-[8px] font-semibold text-slate-400 max-w-[200px] truncate">{formData.memberName}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="bg-indigo-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <ShieldCheck size={9} className="text-indigo-600" />
                            <span className="text-[7px] font-black text-indigo-600 uppercase tracking-wide">Ledger P</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* Member Lookup Modal */}
            <Modal open={showLookup} onCancel={() => setShowLookup(false)} footer={null}
                width={1000} centered styles={{ body: { padding: 0 } }} destroyOnClose
                title={<div className="flex items-center gap-2 py-1"><div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md"><Users size={16} className="text-white" /></div><div><div className="text-sm font-black text-slate-800">Member Lookup</div><div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Select Member</div></div></div>}>
                <div className="p-2">
                    <MemberLookup isModal={true} onSelect={onMemberSelected} onClose={() => setShowLookup(false)} />
                </div>
            </Modal>

            <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #e0e7ff, #c7d2fe); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #c7d2fe, #a5b4fc); }
        
        .pvc-compact-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          padding: 6px 8px !important; 
          border-bottom: 2px solid #e2e8f0 !important;
          font-weight: 800 !important;
        }
        .pvc-compact-table .ant-table-tbody > tr > td { 
          padding: 3px 6px !important; 
          border-bottom: 1px solid #f1f5f9 !important; 
        }
        .pvc-compact-table .ant-table-tbody > tr:hover > td {
          background: #f0f9ff !important;
        }
        
        /* Yellowish/light green background for rows with code selected (legacy style) */
        .pvc-compact-table .ant-table-tbody > tr.row-with-code > td {
          background: #fefce8 !important; /* Light yellow */
        }
        
        .pvc-compact-table .ant-table-tbody > tr.row-with-code:hover > td {
          background: #fef9c3 !important; /* Slightly darker yellow on hover */
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-input-number-focused { 
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important; 
        }
        
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        
        .ant-radio-wrapper { font-size: 10px !important; }
        .ant-radio-inner { width: 14px !important; height: 14px !important; }
        .ant-radio-inner::after { width: 14px !important; height: 14px !important; top: 2px !important; left: 2px !important; }
        
        /* Code Select Dropdown Styles */
        .code-select .ant-select-selector {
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
        
        .code-select .ant-select-selection-search-input {
          height: 22px !important;
          font-size: 9px !important;
        }
        
        .code-select .ant-select-selection-item {
          line-height: 22px !important;
          font-size: 9px !important;
          font-weight: 700 !important;
        }
        
        .code-select .ant-select-selection-placeholder {
          line-height: 22px !important;
          font-size: 9px !important;
          color: #94a3b8 !important;
        }
        
        .code-select:hover .ant-select-selector,
        .code-select.ant-select-focused .ant-select-selector {
          background: white !important;
          border-color: #818cf8 !important;
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .code-select .ant-select-arrow {
          color: #94a3b8 !important;
          font-size: 10px !important;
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
          background: #eef2ff !important;
          font-weight: 800 !important;
        }
        
        .ant-select-item-option-active {
          background: #f0f9ff !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default PaymentVoucherForm;
