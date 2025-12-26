import React from 'react';
import { Save, RotateCcw, X } from 'lucide-react';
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
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-2">
        <div className="max-w-5xl mx-auto">
          {/* Main Form Container - Compact Layout */}
          <div className="bg-white rounded-lg shadow-lg border border-slate-200 p-3">
            {/* Two Column Grid Layout */}
            <div className="grid grid-cols-2 gap-3">
              {/* Left Column */}
              <div className="space-y-2">
                {/* Loan Information Section */}
                <div className="bg-slate-50 rounded-lg p-2 border border-slate-200">
                  <h2 className="text-sm font-semibold text-slate-800 mb-2 pb-1 border-b border-slate-200">
                    Loan Information
                  </h2>

                  <div className="space-y-2">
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
                      label="Member Number"
                      name="memberNumber"
                      value={formData.memberNumber}
                      onChange={handleInputChange}
                      hasLookup
                      onLookup={() => handleLookup('memberNumber')}
                      required
                      error={errors.memberNumber ?? ""}
                      placeholder="Enter member number"
                    />

                    <FormField
                      label="Office"
                      name="office"
                      value={formData.office}
                      onChange={handleInputChange}
                      hasLookup
                      onLookup={() => handleLookup('office')}
                      error={errors.office ?? ""}
                      placeholder="Select office"
                    />
                  </div>
                </div>

                {/* Loan Details Section */}
                <div className="bg-slate-50 rounded-lg p-2 border border-slate-200">
                  <h2 className="text-sm font-semibold text-slate-800 mb-2 pb-1 border-b border-slate-200">
                    Loan Details
                  </h2>

                  <div className="space-y-2">
                    <FormField
                      label="Loan Case No"
                      name="loanCaseNo"
                      value={formData.loanCaseNo}
                      onChange={handleInputChange}
                      required
                      error={errors.loanCaseNo ?? ""}
                      placeholder="Enter loan case number"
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
                      label="Sanction Amount"
                      name="sanctionAmount"
                      value={formData.sanctionAmount}
                      onChange={handleInputChange}
                      type="number"
                      required
                      error={errors.sanctionAmount ?? ""}
                      placeholder="Enter sanction amount"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-2">
                {/* Surety Information Section */}
                <div className="bg-slate-50 rounded-lg p-2 border border-slate-200">
                  <h2 className="text-sm font-semibold text-slate-800 mb-2 pb-1 border-b border-slate-200">
                    Surety Information
                  </h2>

                  <div className="space-y-2">
                    <FormField
                      label="Surety 1"
                      name="surety1"
                      value={formData.surety1}
                      onChange={handleInputChange}
                      hasLookup
                      onLookup={() => handleLookup('surety1')}
                      required
                      error={errors.surety1 ?? ""}
                      placeholder="Select primary surety"
                    />

                    <FormField
                      label="Surety 2"
                      name="surety2"
                      value={formData.surety2}
                      onChange={handleInputChange}
                      hasLookup
                      onLookup={() => handleLookup('surety2')}
                      error={errors.surety2 ?? ""}
                      placeholder="Select secondary surety (optional)"
                    />
                  </div>
                </div>

                {/* Action Buttons - Positioned in right column */}
                <div className="flex flex-col gap-2 pt-2">
                  <button
                    onClick={handleSubmit}
                    className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                  >
                    <Save size={14} className="mr-2" />
                    Save Changes
                  </button>

                  <button
                    onClick={resetForm}
                    className="inline-flex items-center justify-center px-4 py-2 bg-slate-600 text-white text-sm font-medium rounded-lg shadow-sm hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 transition-all duration-200"
                  >
                    <RotateCcw size={14} className="mr-2" />
                    Reset Form
                  </button>

                  <button
                    className="inline-flex items-center justify-center px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all duration-200"
                  >
                    <X size={14} className="mr-2" />
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangeLoanSuretyForm;
