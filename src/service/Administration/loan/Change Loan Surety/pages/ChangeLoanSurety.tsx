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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Modern Title Bar */}
        <div className="bg-white rounded-t-xl shadow-lg border border-slate-200">
          <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white px-8 py-6 rounded-t-xl">
            <h1 className="text-2xl font-semibold tracking-wide">Change Loan Surety</h1>
            <p className="text-blue-100 text-sm mt-1">Modify surety information for existing loans</p>
          </div>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-b-xl shadow-lg border-x border-b border-slate-200 p-8">
          <div className="space-y-8">
            {/* Loan Information Section */}
            <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 mb-6 pb-2 border-b border-slate-200">
                Loan Information
              </h2>
              
              <div className="space-y-5">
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
            <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 mb-6 pb-2 border-b border-slate-200">
                Loan Details
              </h2>
              
              <div className="space-y-5">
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

            {/* Surety Information Section */}
            <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 mb-6 pb-2 border-b border-slate-200">
                Surety Information
              </h2>
              
              <div className="space-y-5">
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

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 pt-6 border-t border-slate-200">
              <button
                onClick={handleSubmit}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg shadow-md hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
              >
                <Save size={18} className="mr-2" />
                Save Changes
              </button>
              
              <button
                onClick={resetForm}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-slate-500 to-slate-600 text-white font-medium rounded-lg shadow-md hover:from-slate-600 hover:to-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 transition-all duration-200"
              >
                <RotateCcw size={18} className="mr-2" />
                Reset Form
              </button>
              
              <button
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-medium rounded-lg shadow-md hover:from-red-600 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-200"
              >
                <X size={18} className="mr-2" />
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangeLoanSuretyForm;