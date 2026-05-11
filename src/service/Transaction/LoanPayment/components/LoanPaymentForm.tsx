// components/LoanPaymentForm.tsx

import React from 'react';
import {
    Input,
    Select,
    DatePicker,
    Modal,
    Button,
    ConfigProvider
} from 'antd';
import {
    RotateCcw,
    Save,
    X,
} from 'lucide-react';

import { LoanPaymentHookReturn } from '../interface/LoanPaymentInterfaces';

import dayjs from 'dayjs';

const { Option } = Select;


const LoanPaymentForm: React.FC<LoanPaymentHookReturn> = ({
    formData,
    modalData,
    loanCases,
    isLoadingCases,
    actualAmount,
    totalReceipt,
    updateField,
    updateModalField,
    handleLoanCaseChange,
    openSanctionWindow,
    closeModal,
    handleModalSave,
    handleSave,
    handleReset,
    data,
    headList,
    addVoucherEntry,
    updateVoucherEntry,
    removeVoucherEntry,
}) => {

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#6366f1', // indigo-500
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-800">

                {/* Compact Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-violet-600 border-b-2 border-indigo-700 px-2 py-1 flex items-center justify-between sticky top-0 z-10 shadow-lg shrink-0">
                    <div className="flex items-center gap-1.5">
                        <div className="bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded border border-white/30">
                            <span className="font-black text-[10px] text-white uppercase tracking-wide">💰 Loan Payment</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="bg-indigo-500/50 text-white px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-wide border border-white/20">Credit Unit</span>
                            <span className="text-[7px] font-black text-indigo-200 uppercase tracking-wide">Secure</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <div className="hidden lg:flex items-center gap-1 px-1.5 py-0.5 bg-white/10 backdrop-blur-sm rounded border border-white/20">
                            <span className="text-[7px] font-black text-indigo-200 uppercase tracking-wide">Date:</span>
                            <span className="text-[8px] font-black text-white">{dayjs().format('DD MMM YY')}</span>
                        </div>

                        <button
                            onClick={handleReset}
                            className="p-1 text-white/70 hover:text-white hover:bg-white/20 rounded transition-all active:scale-95"
                            title="Reset"
                        >
                            <RotateCcw size={14} strokeWidth={2.5} />
                        </button>

                        <div className="h-4 w-px bg-white/20"></div>

                        <button
                            onClick={handleSave}
                            className="group flex items-center gap-1 px-3 py-1 bg-white text-indigo-700 rounded font-black text-[9px] uppercase tracking-wide shadow-lg hover:bg-indigo-50 transition-all hover:scale-105 active:scale-95"
                        >
                            <Save size={12} className="group-hover:scale-110 transition-transform" />
                            <span>Save</span>
                        </button>
                    </div>
                </div>

                {/* Main Workspace - Compact */}
                <div className="flex-1 overflow-auto p-1.5 bg-slate-50">
                    <div className="max-w-7xl mx-auto space-y-1.5">

                        {/* Top Section: Loan Selection & Status */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5">

                            {/* Loan Selection Card */}
                            <div className="lg:col-span-8 bg-white border-2 border-indigo-400 rounded p-1.5 shadow-sm">
                                <div className="flex flex-col sm:flex-row gap-1.5 items-end">
                                    <div className="flex-1 w-full space-y-0.5">
                                        <label className="text-[7px] font-black text-indigo-900 uppercase tracking-wide">Loan Case No / Application</label>
                                        <Select
                                            showSearch
                                            value={formData.loanCaseNo}
                                            onChange={handleLoanCaseChange}
                                            loading={isLoadingCases}
                                            className="w-full h-6 custom-select-compact font-bold"
                                            placeholder="Search..."
                                            optionFilterProp="children"
                                            listHeight={300}
                                            popupClassName="compact-dropdown"
                                            suffixIcon={<span className="text-slate-400 text-[10px]">🔍</span>}
                                        >
                                            {loanCases.map(loan => (
                                                <Option key={loan.loanCaseNo} value={loan.loanCaseNo}>
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-black text-[9px] text-slate-700">{loan.loanCaseNo}</span>
                                                        <span className="text-[8px] text-slate-500 font-bold">{loan.memberName}</span>
                                                    </div>
                                                </Option>
                                            ))}
                                        </Select>
                                    </div>
                                    <button
                                        onClick={openSanctionWindow}
                                        className={`h-6 px-2 rounded text-[8px] font-black uppercase tracking-wide flex items-center gap-1 transition-all border-2 shrink-0 ${formData.sanctionLoanAmount
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-400'
                                            : 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700'
                                            }`}
                                    >
                                        {formData.sanctionLoanAmount ? '✓ Sanctioned' : 'Sanction'}
                                    </button>
                                </div>
                            </div>

                            {/* Status Card */}
                            <div className="lg:col-span-4 bg-gradient-to-br from-indigo-50 to-violet-50 border-2 border-indigo-400 rounded p-1.5 shadow-sm">
                                <div className="flex items-center gap-1 mb-0.5">
                                    <h3 className="text-[8px] font-black uppercase tracking-wide text-indigo-900">Sanction Specs</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                    <div>
                                        <span className="text-[7px] font-black text-indigo-600 uppercase tracking-wide block">Limit</span>
                                        <div className="text-[13px] font-black text-indigo-900 tracking-tight">
                                            ₹{formData.sanctionLoanAmount || '0.00'}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-[7px] font-black text-indigo-600 uppercase tracking-wide block">Terms</span>
                                        <div className="text-[13px] font-black text-indigo-900 tracking-tight flex items-baseline gap-0.5">
                                            {formData.noOfInstallments || '0'} <span className="text-[7px] text-indigo-600 font-black uppercase">Inst</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Member Details Card - Compact */}
                        <div className="bg-white border-2 border-violet-400 rounded p-1.5 shadow-sm">
                            <div className="flex items-center gap-1 mb-1 border-b border-violet-200 pb-0.5">
                                <h3 className="text-[8px] font-black uppercase tracking-wide text-violet-900">Member Details</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-1.5">
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Member No</label>
                                    <Input value={formData.memberNo} readOnly className="h-5 bg-slate-50 border border-slate-300 rounded text-[9px] font-black text-slate-900 px-1.5 py-0.5" />
                                </div>
                                <div className="md:col-span-2 space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Full Name</label>
                                    <Input value={formData.memberName} readOnly className="h-5 bg-slate-50 border border-slate-300 rounded text-[9px] font-black text-slate-900 px-1.5 py-0.5" />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Loan Type</label>
                                    <div className="h-5 bg-violet-50 border-2 border-violet-300 rounded flex items-center px-1.5 text-[9px] font-black text-violet-900">
                                        {modalData.loanType || 'N/A'}
                                    </div>
                                </div>

                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Office</label>
                                    <Input value={formData.officeNo} readOnly className="h-5 bg-slate-50 border border-slate-300 rounded text-[9px] font-black text-slate-900 px-1.5 py-0.5" />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Sanction Amt</label>
                                    <Input value={formData.sanctionLoanAmount || '0'} readOnly className="h-5 bg-emerald-50 border-2 border-emerald-300 rounded text-[9px] font-black text-emerald-700 px-1.5 py-0.5" />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Account Head</label>
                                    <Input value={formData.hName || 'LOAN DISBURSEMENT'} readOnly className="h-5 bg-slate-50 border border-slate-300 rounded text-[9px] font-black text-slate-900 px-1.5 py-0.5" />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Installment</label>
                                    <Input
                                        value={formData.sanctionLoanAmount ? (parseFloat(formData.sanctionLoanAmount) / (parseInt(formData.noOfInstallments) || 1)).toFixed(2) : '0'}
                                        readOnly
                                        className="h-5 bg-slate-50 border border-slate-300 rounded text-[9px] font-black text-slate-900 px-1.5 py-0.5"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Payment Mode Card - Compact */}
                        <div className="bg-white border-2 border-cyan-400 rounded p-1.5 shadow-sm">
                            <div className="flex items-center justify-between mb-1 border-b border-cyan-200 pb-0.5">
                                <h3 className="text-[8px] font-black uppercase tracking-wide text-cyan-900">Mode Of Payment</h3>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5">

                                {/* Radio Selector - Compact */}
                                <div className="lg:col-span-3 space-y-1">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Select Mode</label>
                                    <div className="bg-slate-50 p-0.5 rounded border-2 border-slate-300 flex flex-col gap-0.5">
                                        <div
                                            className={`flex items-center gap-1 p-1 rounded cursor-pointer transition-all border ${formData.paymentMode === 'cash' ? 'bg-white shadow-sm border-cyan-300' : 'border-transparent hover:bg-white/50'}`}
                                            onClick={() => updateField('paymentMode', 'cash')}
                                        >
                                            <div className={`w-2.5 h-2.5 rounded-full border-2 flex items-center justify-center ${formData.paymentMode === 'cash' ? 'border-cyan-600' : 'border-slate-300'}`}>
                                                {formData.paymentMode === 'cash' && <div className="w-1 h-1 rounded-full bg-cyan-600" />}
                                            </div>
                                            <span className={`text-[8px] font-black uppercase tracking-wide ${formData.paymentMode === 'cash' ? 'text-cyan-900' : 'text-slate-500'}`}>Cash</span>
                                        </div>
                                        <div
                                            className={`flex items-center gap-1 p-1 rounded cursor-pointer transition-all border ${formData.paymentMode === 'bank' ? 'bg-white shadow-sm border-cyan-300' : 'border-transparent hover:bg-white/50'}`}
                                            onClick={() => updateField('paymentMode', 'bank')}
                                        >
                                            <div className={`w-2.5 h-2.5 rounded-full border-2 flex items-center justify-center ${formData.paymentMode === 'bank' ? 'border-cyan-600' : 'border-slate-300'}`}>
                                                {formData.paymentMode === 'bank' && <div className="w-1 h-1 rounded-full bg-cyan-600" />}
                                            </div>
                                            <span className={`text-[8px] font-black uppercase tracking-wide ${formData.paymentMode === 'bank' ? 'text-cyan-900' : 'text-slate-500'}`}>Bank</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-1 mt-1">
                                        <div>
                                            <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide block">Actual</label>
                                            <div className="h-5 bg-slate-50 border-2 border-slate-300 rounded flex items-center px-1 text-[9px] font-black text-slate-900">
                                                ₹{actualAmount > 0 ? actualAmount.toFixed(2) : (formData.sanctionLoanAmount || '0.00')}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide block">Bank Bal</label>
                                            <div className="h-5 bg-slate-50 border-2 border-slate-300 rounded flex items-center px-1 text-[9px] font-black text-slate-900">
                                                ₹0.00
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Dynamic Fields - Compact */}
                                <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-1.5">
                                    {formData.paymentMode === 'bank' ? (
                                        <>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Source Bank</label>
                                                <Select
                                                    value={formData.bankName}
                                                    onChange={(val) => updateField('bankName', val)}
                                                    className="w-full h-6 custom-select-compact font-bold"
                                                    placeholder="Select Bank"
                                                >
                                                    <Option value="sbi">State Bank of India</Option>
                                                    <Option value="hdfc">HDFC Bank</Option>
                                                    <Option value="icici">ICICI Bank</Option>
                                                </Select>
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Cheque / Ref No</label>
                                                <Input
                                                    value={formData.chequeNo}
                                                    onChange={(e) => updateField('chequeNo', e.target.value)}
                                                    className="h-6 bg-slate-50 border border-slate-300 rounded text-[9px] font-black text-slate-900 px-1.5 font-mono"
                                                    placeholder="000000"
                                                />
                                            </div>
                                            <div className="space-y-0.5">
                                                <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Date</label>
                                                <DatePicker
                                                    value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                    onChange={(date) => updateField('chequeDate', date)}
                                                    className="w-full h-6 bg-slate-50 border border-slate-300 rounded font-bold compact-datepicker"
                                                    format="DD-MMM-YY"
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <div className="space-y-0.5">
                                            <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Payment Date</label>
                                            <DatePicker
                                                value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                onChange={(date) => updateField('chequeDate', date)}
                                                className="w-full h-6 bg-slate-50 border border-slate-300 rounded font-bold compact-datepicker"
                                                format="DD-MMM-YY"
                                            />
                                        </div>
                                    )}

                                    <div className="md:col-span-3 space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Narration</label>
                                        <Input.TextArea
                                            value={formData.narration}
                                            onChange={(e) => updateField('narration', e.target.value)}
                                            rows={1}
                                            className="bg-slate-50 border border-slate-300 rounded text-[9px] font-bold text-slate-700 resize-none py-1 px-1.5"
                                            placeholder="Enter remarks..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Transaction Breakdown Table - Compact with Scroll */}
                        <div className="bg-white border-2 border-amber-400 rounded overflow-hidden shadow-sm flex flex-col max-h-[200px]">
                            <div className="flex justify-between items-center px-1.5 py-0.5 bg-amber-50 border-b-2 border-amber-300 sticky top-0 z-10">
                                <span className="text-[8px] font-black text-amber-900 uppercase tracking-wide">Breakdown</span>
                                <Button
                                    size="small"
                                    type="dashed"
                                    onClick={addVoucherEntry}
                                    className="text-[8px] font-black text-amber-700 border-amber-400 bg-amber-100 h-5 px-2"
                                >
                                    + Add
                                </Button>
                            </div>
                            <div className="overflow-auto flex-1 compact-scrollbar">
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-amber-50/90 backdrop-blur-sm">
                                        <tr className="border-b border-amber-200">
                                            <th className="py-1 px-1.5 text-[7px] font-black text-amber-800 uppercase tracking-wide w-8 text-center">Sr</th>
                                            <th className="py-1 px-1.5 text-[7px] font-black text-amber-800 uppercase tracking-wide w-24">Code</th>
                                            <th className="py-1 px-1.5 text-[7px] font-black text-amber-800 uppercase tracking-wide">Name</th>
                                            <th className="py-1 px-1.5 text-[7px] font-black text-amber-800 uppercase tracking-wide w-16">Type</th>
                                            <th className="py-1 px-1.5 text-[7px] font-black text-amber-800 uppercase tracking-wide text-right w-24">Amount</th>
                                            <th className="py-1 px-1.5 w-6"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-[9px] font-black text-slate-900">
                                        {data && data.length > 0 ? (
                                            data.map((entry, index) => (
                                                <tr key={index} className="border-b border-amber-100 last:border-0 hover:bg-amber-50/30 group">
                                                    <td className="py-0.5 px-1.5 text-center text-slate-500 text-[8px]">{index + 1}</td>
                                                    <td className="py-0.5 px-1">
                                                        {index === 0 ? (
                                                            <div className="px-1.5 py-0.5 text-slate-900 bg-slate-100 rounded border border-slate-300 text-[8px] font-black">{entry.code}</div>
                                                        ) : (
                                                            <Select
                                                                showSearch
                                                                value={entry.code}
                                                                onChange={(val) => updateVoucherEntry(index, 'code', val)}
                                                                className="w-full compact-table-select"
                                                                placeholder="Select"
                                                                optionFilterProp="children"
                                                                filterOption={(input, option) =>
                                                                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                                                }
                                                                options={headList.map(h => ({ value: h.code, label: `${h.code} - ${h.name}` }))}
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="py-0.5 px-1">
                                                        {index === 0 ? (
                                                            <div className="px-1.5 py-0.5 text-slate-700 truncate max-w-[150px] text-[8px] font-bold" title={entry.name}>
                                                                {entry.name}
                                                            </div>
                                                        ) : (
                                                            <Select
                                                                showSearch
                                                                value={entry.code}
                                                                onChange={(val) => updateVoucherEntry(index, 'code', val)}
                                                                className="w-full compact-table-select"
                                                                placeholder="Select"
                                                                optionFilterProp="children"
                                                                filterOption={(input, option) =>
                                                                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                                                }
                                                                options={headList.map(h => ({ value: h.code, label: `${h.name} [${h.code}]` }))}
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="py-0.5 px-1">
                                                        {index === 0 ? (
                                                            <div className={`px-1.5 py-0.5 text-[8px] font-black ${entry.rp === 'Payment' ? 'text-rose-700' : 'text-emerald-700'}`}>
                                                                {entry.rp}
                                                            </div>
                                                        ) : (
                                                            <Select
                                                                value={entry.rp}
                                                                onChange={(val) => updateVoucherEntry(index, 'rp', val)}
                                                                className={`w-full compact-table-select ${entry.rp === 'Payment' ? 'text-rose-700' : 'text-emerald-700'}`}
                                                                options={[
                                                                    { value: 'Receipt', label: 'Receipt' },
                                                                    { value: 'Payment', label: 'Payment' }
                                                                ]}
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="py-0.5 px-1">
                                                        {index === 0 ? (
                                                            <div className="px-1.5 py-0.5 text-right text-rose-700 bg-rose-50 rounded border border-rose-300 text-[9px] font-black">
                                                                {entry.amount.toFixed(2)}
                                                            </div>
                                                        ) : (
                                                            <Input
                                                                type="number"
                                                                value={entry.amount}
                                                                onChange={(e) => updateVoucherEntry(index, 'amount', e.target.value)}
                                                                className="text-right text-[9px] font-black h-5 border-slate-300 focus:border-amber-500 px-1"
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="py-0.5 px-1 text-center">
                                                        {index > 0 && (
                                                            <button
                                                                onClick={() => removeVoucherEntry(index)}
                                                                className="p-0.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors opacity-0 group-hover:opacity-100"
                                                            >
                                                                <X size={12} />
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={6} className="py-6 text-center text-slate-400 font-bold text-[9px]">
                                                    No transaction details. Select a loan case.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Footer Totals - Compact */}
                        <div className="grid grid-cols-2 gap-1.5">
                            <div className="bg-white border-2 border-emerald-400 p-1.5 rounded flex justify-between items-center shadow-sm">
                                <span className="text-[7px] font-black text-emerald-700 uppercase tracking-wide">Total Receipts</span>
                                <span className="text-[14px] font-black text-emerald-900 tracking-tight">₹{totalReceipt.toFixed(2)}</span>
                            </div>
                            <div className="bg-gradient-to-r from-rose-50 to-white border-2 border-rose-400 p-1.5 rounded flex justify-between items-center shadow-sm">
                                <span className="text-[7px] font-black text-rose-700 uppercase tracking-wide">Net Disbursable</span>
                                <span className="text-[14px] font-black text-rose-900 tracking-tight">
                                    ₹{actualAmount > 0 ? actualAmount.toFixed(2) : (formData.sanctionLoanAmount || '0.00')}
                                </span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Sanction Modal - Compact */}
                <Modal
                    title={<span className="text-[11px] font-black uppercase text-slate-900 tracking-wide">Sanction Authorization</span>}
                    open={modalData.isOpen}
                    onCancel={closeModal}
                    footer={null}
                    width={600}
                    className="compact-modal"
                    centered
                >
                    <div className="p-1.5">
                        <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2 rounded border-2 border-slate-300 mb-2">
                            <div className="flex flex-col">
                                <span className="text-[7px] font-black text-slate-600 uppercase tracking-wide mb-0.5">Applicant</span>
                                <span className="font-black text-[9px] text-slate-900">{modalData.memberName}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[7px] font-black text-slate-600 uppercase tracking-wide mb-0.5">Applied For</span>
                                <span className="font-black text-[9px] text-indigo-700">₹{modalData.appliedAmount}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[7px] font-black text-slate-600 uppercase tracking-wide mb-0.5">Basic Salary</span>
                                <span className="font-black text-[9px] text-slate-900">₹{modalData.basicPay}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[7px] font-black text-slate-600 uppercase tracking-wide mb-0.5">Share Capital</span>
                                <span className="font-black text-[9px] text-emerald-700">₹{modalData.shareAmount}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 bg-white rounded">
                            <div className="space-y-2">
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Approved Sanction</label>
                                    <Input
                                        value={modalData.sanctionedAmount}
                                        onChange={(e) => updateModalField('sanctionedAmount', e.target.value)}
                                        className="h-6 font-black text-[9px] text-emerald-700 border-2 border-emerald-300 px-1.5"
                                    />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Installments</label>
                                    <Input
                                        value={modalData.noOfInstallments}
                                        onChange={(e) => updateModalField('noOfInstallments', e.target.value)}
                                        className="h-6 font-black text-[9px] border-2 border-slate-300 px-1.5"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Interest Rate (%)</label>
                                    <Input
                                        value={modalData.rate}
                                        onChange={(e) => updateModalField('rate', e.target.value)}
                                        className="h-6 font-black text-[9px] text-indigo-700 border-2 border-indigo-300 px-1.5"
                                    />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide">Penal Rate (%)</label>
                                    <Input
                                        value={modalData.penalRate}
                                        onChange={(e) => updateModalField('penalRate', e.target.value)}
                                        className="h-6 font-black text-[9px] text-rose-700 border-2 border-rose-300 px-1.5"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-1.5 mt-3 pt-1.5 border-t border-slate-200">
                            <Button onClick={closeModal} className="h-6 px-3 rounded font-black text-[8px] text-slate-600 hover:text-slate-900">
                                Cancel
                            </Button>
                            <Button
                                type="primary"
                                onClick={handleModalSave}
                                className="h-6 px-4 bg-indigo-600 hover:bg-indigo-700 rounded font-black text-[8px] uppercase tracking-wide shadow-lg border-none"
                            >
                                Confirm
                            </Button>
                        </div>
                    </div>
                </Modal>

                <style>{`
                    /* Compact Select Styles */
                    .custom-select-compact .ant-select-selector {
                        border-radius: 4px !important;
                        border-color: #cbd5e1 !important;
                        background-color: #f8fafc !important;
                        height: 24px !important;
                        padding: 0 6px !important;
                    }
                    .custom-select-compact .ant-select-selection-item {
                        font-weight: 900 !important;
                        color: #0f172a !important;
                        font-size: 9px !important;
                        line-height: 22px !important;
                    }
                    .custom-select-compact .ant-select-arrow {
                        font-size: 10px !important;
                    }
                    
                    /* Compact Dropdown */
                    .compact-dropdown {
                        border-radius: 6px !important;
                        padding: 4px !important;
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
                        border: 2px solid #e2e8f0 !important;
                    }
                    .compact-dropdown .ant-select-item {
                        border-radius: 4px !important;
                        margin-bottom: 1px !important;
                        padding: 2px 6px !important;
                        font-size: 9px !important;
                        font-weight: 900 !important;
                    }
                    .compact-dropdown .ant-select-item-option-active {
                        background-color: #eef2ff !important;
                        color: #4f46e5 !important;
                    }
                    .compact-dropdown .ant-select-item-option-selected {
                        background-color: #4f46e5 !important;
                        color: white !important;
                    }
                    
                    /* Compact Table Select */
                    .compact-table-select .ant-select-selector {
                        height: 20px !important;
                        min-height: 20px !important;
                        padding: 0 4px !important;
                        border-radius: 3px !important;
                        font-size: 8px !important;
                        font-weight: 900 !important;
                    }
                    .compact-table-select .ant-select-selection-item {
                        line-height: 18px !important;
                        font-size: 8px !important;
                        font-weight: 900 !important;
                    }
                    .compact-table-select .ant-select-arrow {
                        font-size: 8px !important;
                    }
                    
                    /* Compact DatePicker */
                    .compact-datepicker .ant-picker-input > input {
                        font-size: 9px !important;
                        font-weight: 900 !important;
                    }
                    
                    /* Compact Scrollbar */
                    .compact-scrollbar::-webkit-scrollbar {
                        width: 6px;
                        height: 6px;
                    }
                    .compact-scrollbar::-webkit-scrollbar-track {
                        background: #f1f5f9;
                        border-radius: 10px;
                    }
                    .compact-scrollbar::-webkit-scrollbar-thumb {
                        background: #fbbf24;
                        border-radius: 10px;
                        border: 1px solid #f59e0b;
                    }
                    .compact-scrollbar::-webkit-scrollbar-thumb:hover {
                        background: #f59e0b;
                    }
                    
                    /* Compact Modal */
                    .compact-modal .ant-modal-content {
                        padding: 8px !important;
                    }
                    .compact-modal .ant-modal-header {
                        padding: 8px 12px !important;
                        margin-bottom: 8px !important;
                    }
                    .compact-modal .ant-modal-body {
                        padding: 0 !important;
                    }
                    
                    /* Input Compact Styles */
                    .ant-input-number-compact {
                        font-size: 9px !important;
                        font-weight: 900 !important;
                    }
                `}</style>
            </div>
        </ConfigProvider>
    );
};
export default LoanPaymentForm;
