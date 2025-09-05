import React from 'react';
import { useFDInterestVoucher } from '../hooks/useFDInterestVoucher';
import { formatCurrency } from '../../../../../utils/formatters';

const FDInterestVoucherPosting: React.FC = () => {
  const {
    formData,
    errors,
    updateField,
    updateFdDetails,
    resetForm,
    handlePrint,
    setFdOption,
  } = useFDInterestVoucher();
  
  const { fdVoucher, fdDetails, fdOption, totalAmount } = formData;

  return (
    <div className="p-2 bg-white border w-full text-sm">
      {/* Header */}
      <div className="font-bold text-blue-900">FD Voucher Creation...</div>

      {/* Voucher and Date */}
      <div className="flex justify-between mt-1">
        <div>
          Voucher No.{" "}
          <input
            type="text"
            className={`border w-24 h-5 text-xs px-1 ${errors.voucherNo ? 'border-red-500' : ''}`}
            value={fdVoucher.voucherNo}
            onChange={(e) => updateField('voucherNo', e.target.value)}
          />
        </div>
        <div>
          Trans Date:{" "}
          <span className="font-semibold">
            {new Date(fdVoucher.transDate).toLocaleDateString('en-GB')}
          </span>
        </div>
      </div>

      {/* FD Interest / FD Payment */}
      <div className="mt-2 flex items-center gap-4">
        <label className="flex items-center gap-1">
          <input 
            type="radio" 
            name="fdOption" 
            checked={fdOption === 'interest'}
            onChange={() => setFdOption('interest')}
          />{" "}
          FD Interest
        </label>
        <label className="flex items-center gap-1">
          <input 
            type="radio" 
            name="fdOption"
            checked={fdOption === 'payment'}
            onChange={() => setFdOption('payment')}
          />{" "}
          FD Payment
        </label>
      </div>

      {/* Member / Cert / AccNo */}
      <div className="mt-2 grid grid-cols-3 gap-2">
        <div>
          <div>Member No. {errors.memberNo && <span className="text-red-500 text-xs">*</span>}</div>
          <input 
            className={`border w-full h-5 text-xs px-1 ${errors.memberNo ? 'border-red-500' : ''}`}
            value={fdVoucher.memberNo}
            onChange={(e) => updateField('memberNo', e.target.value)}
          />
        </div>
        <div>
          <div>Cert No. {errors.certNo && <span className="text-red-500 text-xs">*</span>}</div>
          <input 
            className={`border w-full h-5 text-xs px-1 ${errors.certNo ? 'border-red-500' : ''}`}
            value={fdVoucher.certNo}
            onChange={(e) => updateField('certNo', e.target.value)}
          />
        </div>
        <div>
          <div>Acc. No. {errors.accNo && <span className="text-red-500 text-xs">*</span>}</div>
          <input 
            className={`border w-full h-5 text-xs px-1 ${errors.accNo ? 'border-red-500' : ''}`}
            value={fdVoucher.accNo}
            onChange={(e) => updateField('accNo', e.target.value)}
          />
        </div>
      </div>

      {/* Office No + Buttons */}
      <div className="mt-2 flex items-center gap-2">
        <div>
          Office No{" "}
          <input
            type="text"
            className={`border w-20 h-5 text-xs px-1 ${errors.officeNo ? 'border-red-500' : ''}`}
            value={fdVoucher.officeNo}
            onChange={(e) => updateField('officeNo', e.target.value)}
          />
        </div>
        <button 
          className="border px-2 h-6 bg-gray-200 text-xs hover:bg-gray-300"
          onClick={() => {
            // TODO: Implement remove lien functionality
            console.log('Remove Lien clicked');
          }}
        >
          Remove Lien
        </button>
        <button 
          className="border px-2 h-6 bg-blue-500 text-white text-xs hover:bg-blue-600 ml-2"
          onClick={handlePrint}
        >
          Print Voucher
        </button>
        <button 
          className="border px-2 h-6 bg-gray-500 text-white text-xs hover:bg-gray-600 ml-1"
          onClick={resetForm}
        >
          Reset
        </button>
      </div>

      {/* Error Messages */}
      {Object.keys(errors).length > 0 && (
        <div className="mt-2 p-2 bg-red-100 text-red-700 text-xs rounded">
          {Object.values(errors).map((error, index) => (
            <div key={index}>• {error}</div>
          ))}
        </div>
      )}

      {/* FD Details */}
      <div className="border mt-2 p-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
        <div>
          Cert. No. <span className="text-red-500">*</span>
          <input 
            className="border w-24 h-5 ml-1" 
            value={fdDetails.certNo}
            onChange={(e) => updateFdDetails('certNo', e.target.value)}
          />
        </div>
        <div>
          Deposit Date
          <input 
            type="date"
            className="border w-24 h-5 ml-1 text-xs"
            value={fdDetails.depositDate}
            onChange={(e) => updateFdDetails('depositDate', e.target.value)}
          />
        </div>
        <div>
          Rate
          <input 
            type="number"
            className="border w-24 h-5 ml-1"
            value={fdDetails.rate}
            onChange={(e) => updateFdDetails('rate', e.target.value)}
          />
        </div>
        <div>
          Deposit Unit
          <input 
            className="border w-24 h-5 ml-1"
            value={fdDetails.depositUnit}
            onChange={(e) => updateFdDetails('depositUnit', e.target.value)}
          />
        </div>
        <div>
          Dep. Per.
          <input 
            className="border w-24 h-5 ml-1"
            value={fdDetails.depPer}
            onChange={(e) => updateFdDetails('depPer', e.target.value)}
          />
        </div>
        <div>
          Maturity Date
          <input 
            type="date"
            className="border w-24 h-5 ml-1 text-xs"
            value={fdDetails.maturityDate}
            onChange={(e) => updateFdDetails('maturityDate', e.target.value)}
          />
        </div>
        <div>
          FD Interest
          <input 
            className="border w-24 h-5 ml-1"
            value={fdDetails.fdInterest}
            readOnly
          />
        </div>
        <div>
          Last IntPaid Date
          <input 
            type="date"
            className="border w-24 h-5 ml-1 text-xs"
            value={fdDetails.lastIntPaidDate}
            onChange={(e) => updateFdDetails('lastIntPaidDate', e.target.value)}
          />
        </div>
        <div>
          FD Amount
          <input 
            type="number"
            className="border w-24 h-5 ml-1"
            value={fdDetails.fdAmount}
            onChange={(e) => updateFdDetails('fdAmount', e.target.value)}
          />
        </div>
        <div>
          Interest Paid
          <input 
            className="border w-24 h-5 ml-1"
            value={fdDetails.interestPaid}
            readOnly
          />
        </div>
        <div>
          Int Payment Mode
          <select 
            className="border w-24 h-5 ml-1 text-xs"
            value={fdDetails.intPaymentMode}
            onChange={(e) => updateFdDetails('intPaymentMode', e.target.value)}
          >
            <option value="">Select</option>
            <option value="credit">Credit to Account</option>
            <option value="cash">Cash Payment</option>
          </select>
        </div>
        <div>
          Maturity Amount
          <input 
            className="border w-24 h-5 ml-1 font-semibold"
            value={formatCurrency(fdDetails.maturityAmount)}
            readOnly
          />
        </div>
      </div>

      {/* Appl Rate */}
      <div className="mt-2 grid grid-cols-3 text-xs">
        <div className="bg-yellow-100 px-1">Appl. Rate</div>
        <div className="bg-gray-100 px-1">Period As On Date</div>
        <div className="bg-gray-100 px-1">Intt. To Pay</div>
      </div>
      <div className="grid grid-cols-3 text-xs border-b">
        <div className="px-1 py-1">{fdVoucher.applRate || '-'}</div>
        <div className="px-1 py-1">{fdDetails.depPer || '-'} months</div>
        <div className="px-1 py-1 font-semibold">
          {formatCurrency(fdVoucher.calcIntt) || '-'}
        </div>
      </div>

      {/* Narration */}
      <div className="mt-2 flex justify-between items-center">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Enter narration..."
            className="border w-full h-6 px-1 text-xs"
            value={fdVoucher.narration}
            onChange={(e) => updateField('narration', e.target.value)}
          />
        </div>
        <div className="ml-2 font-semibold">
          Total Amount: <span className="text-blue-700">{formatCurrency(totalAmount)}</span>
        </div>
      </div>
    </div>
  );
};

export default FDInterestVoucherPosting;
