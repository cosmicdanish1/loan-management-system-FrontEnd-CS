import React from 'react';
import FormField from '../compoenets/FormField';
import SelectField from '../compoenets/SelectField';
import { useChangeLoanSuretyForm } from '../hooks/useChangeLoanSuretyForm';
import { loanTypes } from '../constants/loanTypes';

const ChangeLoanSuretyForm: React.FC = () => {
  const {
    formData,
    errors,
    handleInputChange,
    handleSubmit,
    resetForm,
    handleLookup
  } = useChangeLoanSuretyForm();

  return (
    <div className="max-w-3xl mx-auto p-2 bg-white rounded-sm">
      <div className="bg-blue-700 text-white px-2 py-1 rounded-t-sm mb-2">
        <h1 className="text-sm font-bold">CHANGE LOAN SURETY</h1>
      </div>

      <div className="space-y-2">
        {/* Loan Information Section */}
        <div className="border border-gray-200 rounded-sm p-2">
          <h2 className="text-xs font-semibold text-gray-800 mb-1">Loan Information</h2>
          
          <SelectField
            label="Loan Type"
            name="loanType"
            value={formData.loanType}
            onChange={handleInputChange}
            options={loanTypes}
            required
            error={errors.loanType ?? ""}
          />

          <FormField
            label="Member No."
            name="memberNumber"
            value={formData.memberNumber}
            onChange={handleInputChange}
            hasLookup
            onLookup={() => handleLookup('memberNumber')}
            required
            error={errors.memberNumber ?? ""}
          />

          <FormField
            label="Office"
            name="office"
            value={formData.office}
            onChange={handleInputChange}
            hasLookup
            onLookup={() => handleLookup('office')}
            error={errors.office ?? ""}
          />
        </div>

        {/* Loan Details Section */}
        <div className="border border-gray-200 rounded-sm p-2">
          <h2 className="text-xs font-semibold text-gray-800 mb-1">Loan Details</h2>
          
          <FormField
            label="Loan Case No"
            name="loanCaseNo"
            value={formData.loanCaseNo}
            onChange={handleInputChange}
            required
            error={errors.loanCaseNo ?? ""}
          />

          <FormField
            label="Sanction Date"
            name="sanctionDate"
            value={formData.sanctionDate}
            onChange={handleInputChange}
            type="date"
            required
            error={errors.sanctionDate ?? ""}
          />

          <FormField
            label="Sanction Amt"
            name="sanctionAmount"
            value={formData.sanctionAmount}
            onChange={handleInputChange}
            type="number"
            required
            error={errors.sanctionAmount ?? ""}
          />
        </div>

        {/* Surety Information Section */}
        <div className="border border-gray-200 rounded-sm p-2">
          <h2 className="text-xs font-semibold text-gray-800 mb-1">Surety Information</h2>
          
          <FormField
            label="Surety 1"
            name="surety1"
            value={formData.surety1}
            onChange={handleInputChange}
            hasLookup
            onLookup={() => handleLookup('surety1')}
            required
            error={errors.surety1 ?? ""}
          />

          <FormField
            label="Surety 2"
            name="surety2"
            value={formData.surety2}
            onChange={handleInputChange}
            hasLookup
            onLookup={() => handleLookup('surety2')}
            error={errors.surety2 ?? ""}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-2 pt-1">
          <button
            onClick={handleSubmit}
            className="px-3 py-1 text-[11px] bg-blue-600 text-white rounded-sm hover:bg-blue-700 focus:outline-none"
          >
            Save
          </button>
          <button
            onClick={resetForm}
            className="px-3 py-1 text-[11px] bg-gray-500 text-white rounded-sm hover:bg-gray-600 focus:outline-none"
          >
            Reset
          </button>
          <button
            className="px-3 py-1 text-[11px] bg-red-500 text-white rounded-sm hover:bg-red-600 focus:outline-none"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangeLoanSuretyForm;