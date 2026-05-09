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

                {/* Premium Header */}
                <div className="bg-white border-b border-slate-200 px-5 py-0 flex items-center justify-between sticky top-0 z-10 shadow-sm transition-all duration-300 shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-1 rounded-xl text-white shadow-lg shadow-indigo-100 ring-2 ring-indigo-50">
                            {/* Icon placeholder if import missing */}
                            <span className="font-bold text-lg">Loan Payment</span>
                        </div>
                        <div>

                            <div className="flex items-center gap-2 mt-1.5 opacity-70">
                                <span className="bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border border-indigo-100">Credit Fulfillment Unit</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                                    Secure Transaction
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 mr-2">
                            <div className="flex flex-col items-end">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Voucher Date</span>
                                <span className="text-xs font-bold text-slate-700 leading-none mt-0.5">{dayjs().format('DD MMM YYYY')}</span>
                            </div>
                            <div className="h-6 w-px bg-slate-200 mx-1"></div>
                        </div>

                        <button
                            onClick={handleReset}
                            className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all active:scale-95"
                            title="Reset Form"
                        >
                            <RotateCcw size={18} strokeWidth={2} />
                        </button>

                        <div className="h-8 w-px bg-slate-100 mx-1"></div>

                        <button
                            onClick={handleSave}
                            className="group flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all hover:translate-y-[-1px] active:translate-y-[0px]"
                        >
                            <Save size={16} className="group-hover:scale-110 transition-transform" />
                            <span>Save</span>
                        </button>
                    </div>
                </div>

                {/* Main Workspace */}
                <div className="flex-1 overflow-auto p-3 lg:p-4 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3">

                        {/* Top Section: Quick Stats & Filters */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                            {/* Loan Selection Card */}
                            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">

                                <div className="flex flex-col sm:flex-row gap-3 items-end">
                                    <div className="flex-1 w-full space-y-1">
                                        <label className="text-[10px] font-black text-black uppercase tracking-widest">Select Pending Application / Loan Case No</label>
                                        <Select
                                            showSearch
                                            value={formData.loanCaseNo}
                                            onChange={handleLoanCaseChange}
                                            loading={isLoadingCases}
                                            className="w-full h-9 custom-select-premium font-bold"
                                            placeholder="Search by ID or Name..."
                                            optionFilterProp="children"
                                            listHeight={400}
                                            popupClassName="premium-dropdown-list"
                                            suffixIcon={<span className="text-slate-400">🔍</span>}
                                        >
                                            {loanCases.map(loan => (
                                                <Option key={loan.loanCaseNo} value={loan.loanCaseNo}>
                                                    <div className="flex items-center justify-between py-1">
                                                        <span className="font-bold text-slate-700">{loan.loanCaseNo}</span>
                                                        <span className="text-xs text-slate-500 font-medium">{loan.memberName}</span>
                                                    </div>
                                                </Option>
                                            ))}
                                        </Select>
                                    </div>
                                    <button
                                        onClick={openSanctionWindow}
                                        className={`h-9 px-4 bg-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 transition-all border shrink-0 ${formData.sanctionLoanAmount
                                            ? 'bg-indigo-600 text-emerald-600 border-emerald-200 '
                                            : 'bg-indigo-600 text-white border-rose-200 hover:bg-indigo-400 text-black'
                                            }`}
                                    >
                                        {formData.sanctionLoanAmount ? 'Sanction Approved' : 'Sanction Loan Amount'}
                                    </button>
                                </div>
                            </div>

                            {/* Status Card */}
                            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                                <div className="relative z-10 flex flex-col justify-between h-full">
                                    <div className="flex items-center gap-2 mb-1.5 text-indigo-600">
                                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Sanction Specs</h3>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Limit</span>
                                            <div className="text-lg font-black text-slate-800 tracking-tight">
                                                ₹ {formData.sanctionLoanAmount || '0.00'}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Terms</span>
                                            <div className="text-lg font-black text-slate-800 tracking-tight flex items-baseline gap-1">
                                                {formData.noOfInstallments || '0'} <span className="text-[10px] text-slate-400 font-bold uppercase">Inst.</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Middle Section: Member & Loan Details */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-2 mb-3 text-indigo-600 border-b border-slate-100 pb-2">
                                <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Member Details</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                                <div className="md:col-span-1 space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Member No</label>
                                    <Input value={formData.memberNo} readOnly className="h-9 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-slate-700" />
                                </div>
                                <div className="md:col-span-2 space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                                    <Input value={formData.memberName} readOnly className="h-9 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-slate-700" />
                                </div>
                                <div className="md:col-span-1 space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loan Type</label>
                                    <div className="h-9 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center px-3 text-xs font-black text-indigo-700">
                                        {modalData.loanType || 'N/A'}
                                    </div>
                                </div>

                                <div className="md:col-span-1 space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Department / Office</label>
                                    <Input value={formData.officeNo} readOnly className="h-9 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-slate-700" />
                                </div>
                                <div className="md:col-span-1 space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sanction Amount</label>
                                    <Input value={formData.sanctionLoanAmount || '0'} readOnly className="h-9 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-emerald-600" />
                                </div>
                                <div className="md:col-span-1 space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Head</label>
                                    <Input value={formData.hName || 'LOAN DISBURSEMENT'} readOnly className="h-9 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-slate-700" />
                                </div>
                                <div className="md:col-span-1 space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Installment Amt.</label>
                                    <Input
                                        value={formData.sanctionLoanAmount ? (parseFloat(formData.sanctionLoanAmount) / (parseInt(formData.noOfInstallments) || 1)).toFixed(2) : '0'}
                                        readOnly
                                        className="h-9 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-slate-700"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Bottom Section: Payment Logic */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                                <div className="flex items-center gap-2 text-indigo-600">
                                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Mode Of Payment</h3>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

                                {/* Radio Selector */}
                                <div className="lg:col-span-3 space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Mode</label>
                                    <div className="bg-slate-50 p-1 rounded-xl border border-slate-200 flex flex-col gap-1">
                                        <div
                                            className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all border ${formData.paymentMode === 'cash' ? 'bg-white shadow-sm border-indigo-100' : 'border-transparent hover:bg-white/50'}`}
                                            onClick={() => updateField('paymentMode', 'cash')}
                                        >
                                            <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${formData.paymentMode === 'cash' ? 'border-indigo-600' : 'border-slate-300'}`}>
                                                {formData.paymentMode === 'cash' && <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />}
                                            </div>
                                            <span className={`text-[10px] font-black uppercase tracking-wider ${formData.paymentMode === 'cash' ? 'text-indigo-700' : 'text-slate-500'}`}>Cash Payment</span>
                                        </div>
                                        <div
                                            className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all border ${formData.paymentMode === 'bank' ? 'bg-white shadow-sm border-indigo-100' : 'border-transparent hover:bg-white/50'}`}
                                            onClick={() => updateField('paymentMode', 'bank')}
                                        >
                                            <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${formData.paymentMode === 'bank' ? 'border-indigo-600' : 'border-slate-300'}`}>
                                                {formData.paymentMode === 'bank' && <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />}
                                            </div>
                                            <span className={`text-[10px] font-black uppercase tracking-wider ${formData.paymentMode === 'bank' ? 'text-indigo-700' : 'text-slate-500'}`}>Bank Transfer</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 mt-2">
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Actual Amount</label>
                                            <div className="h-9 bg-slate-50 border border-slate-200 rounded-lg flex items-center px-2 text-xs font-bold text-slate-700">
                                                ₹ {actualAmount > 0 ? actualAmount.toFixed(2) : (formData.sanctionLoanAmount || '0.00')}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Bank Bal</label>
                                            <div className="h-9 bg-slate-50 border border-slate-200 rounded-lg flex items-center px-2 text-xs font-bold text-slate-700">
                                                ₹ 0.00
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Dynamic Fields */}
                                <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {formData.paymentMode === 'bank' ? (
                                        <>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Source Bank</label>
                                                <Select
                                                    value={formData.bankName}
                                                    onChange={(val) => updateField('bankName', val)}
                                                    className="w-full h-9 custom-select-premium font-bold"
                                                    placeholder="Select Institutional Bank"
                                                >
                                                    <Option value="sbi">State Bank of India</Option>
                                                    <Option value="hdfc">HDFC Bank</Option>
                                                    <Option value="icici">ICICI Bank</Option>
                                                </Select>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cheque / Ref No.</label>
                                                <Input
                                                    value={formData.chequeNo}
                                                    onChange={(e) => updateField('chequeNo', e.target.value)}
                                                    className="h-9 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-slate-700 font-mono"
                                                    placeholder="000000"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</label>
                                                <DatePicker
                                                    value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                    onChange={(date) => updateField('chequeDate', date)}
                                                    className="w-full h-9 bg-slate-50 border-slate-200 rounded-lg font-bold"
                                                    format="DD-MMM-YYYY"
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payment Date</label>
                                            <DatePicker
                                                value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                onChange={(date) => updateField('chequeDate', date)}
                                                className="w-full h-9 bg-slate-50 border-slate-200 rounded-lg font-bold"
                                                format="DD-MMM-YYYY"
                                            />
                                        </div>
                                    )}

                                    <div className="md:col-span-3 space-y-1 mt-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Administrator Narration</label>
                                        <Input.TextArea
                                            value={formData.narration}
                                            onChange={(e) => updateField('narration', e.target.value)}
                                            rows={1}
                                            className="bg-slate-50 border-slate-200 rounded-lg text-xs font-medium text-slate-600 resize-none py-2"
                                            placeholder="Enter transaction remarks..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Transaction Breakdown Grid */}
                        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                            <div className="flex justify-between items-center p-2 bg-slate-50 border-b border-slate-200">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Breakdown</span>
                                <Button
                                    size="small"
                                    type="dashed"
                                    onClick={addVoucherEntry}
                                    className="text-[10px] font-bold text-indigo-600 border-indigo-200 bg-indigo-50"
                                >
                                    + Add Deduction
                                </Button>
                            </div>
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="py-2.5 px-3 text-[9px] font-black text-slate-400 uppercase tracking-widest w-12 text-center">Sr</th>
                                        <th className="py-2.5 px-3 text-[9px] font-black text-slate-400 uppercase tracking-widest w-32">Code</th>
                                        <th className="py-2.5 px-3 text-[9px] font-black text-slate-400 uppercase tracking-widest">Name</th>
                                        <th className="py-2.5 px-3 text-[9px] font-black text-slate-400 uppercase tracking-widest w-20">Type</th>
                                        <th className="py-2.5 px-3 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right w-32">Amount</th>
                                        <th className="py-2.5 px-3 w-8"></th>
                                    </tr>
                                </thead>
                                <tbody className="text-xs font-bold text-slate-700">
                                    {data && data.length > 0 ? (
                                        data.map((entry, index) => (
                                            <tr key={index} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 group">
                                                <td className="py-1 px-3 text-center text-slate-400">{index + 1}</td>
                                                <td className="py-1 px-1">
                                                    {index === 0 ? (
                                                        <div className="px-2 py-1.5 text-slate-700 bg-slate-100 rounded border border-transparent">{entry.code}</div>
                                                    ) : (
                                                        <Select
                                                            showSearch
                                                            value={entry.code}
                                                            onChange={(val) => updateVoucherEntry(index, 'code', val)}
                                                            className="w-full text-xs"
                                                            placeholder="Select"
                                                            optionFilterProp="children"
                                                            filterOption={(input, option) =>
                                                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                                            }
                                                            options={headList.map(h => ({ value: h.code, label: `${h.code} - ${h.name}` }))}
                                                        />
                                                    )}
                                                </td>
                                                <td className="py-1 px-1">
                                                    {index === 0 ? (
                                                        <div className="px-3 py-1.5 text-slate-600 truncate max-w-[200px]" title={entry.name}>
                                                            {entry.name}
                                                        </div>
                                                    ) : (
                                                        <Select
                                                            showSearch
                                                            value={entry.code}
                                                            onChange={(val) => updateVoucherEntry(index, 'code', val)}
                                                            className="w-full text-xs"
                                                            placeholder="Select Name"
                                                            optionFilterProp="children"
                                                            filterOption={(input, option) =>
                                                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                                            }
                                                            options={headList.map(h => ({ value: h.code, label: `${h.name} [${h.code}]` }))}
                                                        />
                                                    )}
                                                </td>
                                                <td className="py-1 px-1">
                                                    {index === 0 ? (
                                                        <div className={`px-2 py-1.5 ${entry.rp === 'Payment' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                                            {entry.rp}
                                                        </div>
                                                    ) : (
                                                        <Select
                                                            value={entry.rp}
                                                            onChange={(val) => updateVoucherEntry(index, 'rp', val)}
                                                            className={`w-full text-xs ${entry.rp === 'Payment' ? 'text-rose-600' : 'text-emerald-600'}`}
                                                            options={[
                                                                { value: 'Receipt', label: 'Receipt' },
                                                                { value: 'Payment', label: 'Payment' }
                                                            ]}
                                                        />
                                                    )}
                                                </td>
                                                <td className="py-1 px-1">
                                                    {index === 0 ? (
                                                        <div className="px-2 py-1.5 text-right text-rose-600 bg-rose-50 rounded border border-transparent">
                                                            {entry.amount.toFixed(2)}
                                                        </div>
                                                    ) : (
                                                        <Input
                                                            type="number"
                                                            value={entry.amount}
                                                            onChange={(e) => updateVoucherEntry(index, 'amount', e.target.value)}
                                                            className="text-right text-xs font-bold h-8 border-slate-200 focus:border-indigo-500"
                                                        />
                                                    )}
                                                </td>
                                                <td className="py-1 px-1 text-center">
                                                    {index > 0 && (
                                                        <button
                                                            onClick={() => removeVoucherEntry(index)}
                                                            className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded transition-colors opacity-0 group-hover:opacity-100"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                                                No transaction details. Select a loan case to start.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Footer Totals */}
                        <div className="grid grid-cols-2 gap-4 pb-4">
                            <div className="bg-white border border-slate-200 p-3 rounded-2xl flex justify-between items-center shadow-sm">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Receipts</span>
                                <span className="text-xl font-black text-slate-800 tracking-tight">₹ {totalReceipt.toFixed(2)}</span>
                            </div>
                            <div className="bg-gradient-to-r from-rose-50 to-white border border-rose-100 p-3 rounded-2xl flex justify-between items-center shadow-sm">
                                <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Net Disbursable</span>
                                <span className="text-xl font-black text-rose-600 tracking-tight">
                                    ₹ {actualAmount > 0 ? actualAmount.toFixed(2) : (formData.sanctionLoanAmount || '0.00')}
                                </span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Sanction Modal */}
                <Modal
                    title={<span className="text-base font-black uppercase text-slate-700 tracking-tight">Sanction Authorization</span>}
                    open={modalData.isOpen}
                    onCancel={closeModal}
                    footer={null}
                    width={800}
                    className="premium-modal"
                    centered
                >
                    <div className="p-2">
                        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-5 rounded-xl border border-slate-100 mb-6">
                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Applicant</span>
                                <span className="font-bold text-slate-700">{modalData.memberName}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Applied For</span>
                                <span className="font-bold text-indigo-600">₹ {modalData.appliedAmount}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Basic Salary</span>
                                <span className="font-bold text-slate-700">₹ {modalData.basicPay}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Share Capital</span>
                                <span className="font-bold text-emerald-600">₹ {modalData.shareAmount}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6 bg-white rounded-xl">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Approved Sanction Amt.</label>
                                    <Input
                                        value={modalData.sanctionedAmount}
                                        onChange={(e) => updateModalField('sanctionedAmount', e.target.value)}
                                        className="h-10 font-bold text-emerald-600 border-emerald-200"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Installments</label>
                                    <Input
                                        value={modalData.noOfInstallments}
                                        onChange={(e) => updateModalField('noOfInstallments', e.target.value)}
                                        className="h-10 font-bold"
                                    />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Interest Rate (%)</label>
                                    <Input
                                        value={modalData.rate}
                                        onChange={(e) => updateModalField('rate', e.target.value)}
                                        className="h-10 font-bold text-indigo-600 border-indigo-200"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Penal Interest Rate (%)</label>
                                    <Input
                                        value={modalData.penalRate}
                                        onChange={(e) => updateModalField('penalRate', e.target.value)}
                                        className="h-10 font-bold text-rose-500 border-rose-200"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-50">
                            <Button onClick={closeModal} className="h-10 px-6 rounded-lg font-bold text-slate-500 hover:text-slate-700">
                                Cancel
                            </Button>
                            <Button
                                type="primary"
                                onClick={handleModalSave}
                                className="h-10 px-8 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-black uppercase tracking-widest shadow-lg shadow-indigo-200 border-none"
                            >
                                Confirm Sanction
                            </Button>
                        </div>
                    </div>
                </Modal>

                <style>{`
                    .custom-select-premium .ant-select-selector {
                        border-radius: 0.5rem !important;
                        border-color: #e2e8f0 !important;
                        background-color: #f8fafc !important;
                    }
                    .custom-select-premium .ant-select-selection-item {
                        font-weight: 700 !important;
                        color: #334155 !important;
                    }
                    .premium-dropdown-list {
                        border-radius: 12px !important;
                        padding: 8px !important;
                        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
                        border: 1px solid #f1f5f9 !important;
                    }
                    .premium-dropdown-list .ant-select-item {
                        border-radius: 8px !important;
                        margin-bottom: 2px !important;
                        transition: all 0.2s ease !important;
                    }
                    .premium-dropdown-list .ant-select-item-option-active {
                        background-color: #f5f3ff !important;
                        color: #6366f1 !important;
                    }
                    .premium-dropdown-list .ant-select-item-option-selected {
                        background-color: #6366f1 !important;
                        color: white !important;
                    }
                    /* Ensure scrollbar is visible and styled */
                    .premium-dropdown-list .rc-virtual-list-scrollbar {
                        width: 6px !important;
                    }
                    .premium-dropdown-list .rc-virtual-list-scrollbar-thumb {
                        background: #e2e8f0 !important;
                        border-radius: 10px !important;
                    }
                `}</style>
            </div>
        </ConfigProvider>
    );
};
export default LoanPaymentForm;
