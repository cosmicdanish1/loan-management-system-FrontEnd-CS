import React from 'react';
import { User, Calendar, MapPin, FileText, Users, Search, Save, RotateCcw } from 'lucide-react';
import { useMemberForm } from '../Hook/useMemberForm';
import type { MemberFormData, SelectOption } from '../interface/interface';

const MemberMaster: React.FC = () => {
  const { formData, handleInputChange } = useMemberForm();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Window Container - Matching screenshot layout */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar - Matching screenshot */}
          <div className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 px-4 py-3 border-b border-blue-700">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-white" />
              <h1 className="text-white font-semibold text-lg tracking-wide">
                Member Master
              </h1>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6 bg-gradient-to-b from-slate-50 to-white">
            <div className="border-2 border-slate-300 rounded-lg p-6 bg-white shadow-sm">

              {/* Member Number and Active Status */}
              <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <label className="text-purple-700 font-semibold text-sm min-w-[120px]">Member Number</label>
                  <input
                    type="text"
                    value={formData.memberNumber}
                    onChange={(e) => handleInputChange('memberNumber', e.target.value)}
                    className="px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm w-32"
                  />
                  <button className="px-3 py-2 bg-slate-200 hover:bg-slate-300 border border-slate-400 rounded-lg text-sm transition-colors duration-200">
                    <Search className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-blue-600 text-sm font-medium">
                  (For New Member, Leave Blank Member Number)
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => handleInputChange('isActive', e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <label className="text-purple-700 font-semibold text-sm">Active</label>
                </div>
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
                <div className="lg:col-span-2">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Members Name</label>
                  <select
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="Mr">Mr</option>
                    <option value="Mrs">Mrs</option>
                    <option value="Ms">Ms</option>
                    <option value="Dr">Dr</option>
                  </select>
                </div>
                <div className="lg:col-span-3">
                  <label className="text-slate-600 text-sm block mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
                <div className="lg:col-span-3">
                  <label className="text-slate-600 text-sm block mb-2">Middle Name</label>
                  <input
                    type="text"
                    value={formData.middleName}
                    onChange={(e) => handleInputChange('middleName', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
                <div className="lg:col-span-4">
                  <label className="text-slate-600 text-sm block mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Gender, DOB, Age, and other fields - Row 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
                <div className="lg:col-span-2">
                  <div className="flex flex-col gap-3">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="gender"
                        value="male"
                        checked={formData.gender === 'male'}
                        onChange={(e) => handleInputChange('gender', 'male')}
                        className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                      />
                      <span className="text-purple-700 font-semibold text-sm">Male</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="gender"
                        value="female"
                        checked={formData.gender === 'female'}
                        onChange={(e) => handleInputChange('gender', 'female')}
                        className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                      />
                      <span className="text-purple-700 font-semibold text-sm">Female</span>
                    </label>
                  </div>
                </div>
                <div className="lg:col-span-3">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Date Of Birth</label>
                  <select
                    value={formData.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="07-Feb-2003">07-Feb-2003</option>
                  </select>
                </div>
                <div className="lg:col-span-3">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Monthly Subscription</label>
                  <input
                    type="text"
                    value={formData.monthlyContribution}
                    onChange={(e) => handleInputChange('monthlyContribution', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
                <div className="lg:col-span-4">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Compulsary Deposit</label>
                  <input
                    type="text"
                    value={formData.compulsatoryDeposit}
                    onChange={(e) => handleInputChange('compulsatoryDeposit', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Age, Sr.No, Insurance - Row 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
                <div className="lg:col-span-1">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Age</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
                <div className="lg:col-span-3">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Sr.No/EPF/P.NO</label>
                  <input
                    type="text"
                    value={formData.srNoEpfPfNo}
                    onChange={(e) => handleInputChange('srNoEpfPfNo', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-3 mt-8">
                    <input
                      type="checkbox"
                      checked={formData.isInsured}
                      onChange={(e) => handleInputChange('isInsured', e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                    />
                    <label className="text-purple-700 font-semibold text-sm">Whether Insured [Yes / No]</label>
                  </div>
                </div>
                <div className="lg:col-span-4">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Amount Of Insurance</label>
                  <input
                    type="text"
                    value={formData.amountOfInsurance}
                    onChange={(e) => handleInputChange('amountOfInsurance', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Designation, Basic Pay, ShareAmt, Retirement Date - Row 3 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
                <div className="lg:col-span-2">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Designation</label>
                  <select
                    value={formData.designation}
                    onChange={(e) => handleInputChange('designation', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="">Select...</option>
                  </select>
                </div>
                <div className="lg:col-span-2">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Basic Pay</label>
                  <input
                    type="text"
                    value={formData.basicPay}
                    onChange={(e) => handleInputChange('basicPay', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">ShareAmt</label>
                  <input
                    type="text"
                    value={formData.shareAmt}
                    onChange={(e) => handleInputChange('shareAmt', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
                <div className="lg:col-span-3">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Retirement Date</label>
                  <select
                    value={formData.retirementDate}
                    onChange={(e) => handleInputChange('retirementDate', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="07-Feb-2003">07-Feb-2003</option>
                  </select>
                </div>
              </div>

              {/* MembershipDate and Department - Row 4 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
                <div className="lg:col-span-2">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">MembershipDate</label>
                  <select
                    value={formData.membershipDate}
                    onChange={(e) => handleInputChange('membershipDate', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="01-Apr-2015">01-Apr-2015</option>
                  </select>
                </div>
                <div className="lg:col-span-4">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Home Address and Status Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Home address</label>
                  <textarea
                    value={formData.homeAddress}
                    onChange={(e) => handleInputChange('homeAddress', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm h-24 resize-none"
                  />
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-purple-700 font-semibold text-sm block mb-2">Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => handleInputChange('status', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                      >
                        <option value="Regular">Regular</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-purple-700 font-semibold text-sm block mb-2">Date Of Withdrawl / Retire</label>
                      <select
                        value={formData.dateOfWithdrawRetire}
                        onChange={(e) => handleInputChange('dateOfWithdrawRetire', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                      >
                        <option value="07-Feb-2003">07-Feb-2003</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-purple-700 font-semibold text-sm block mb-2">Cast Category</label>
                      <select
                        value={formData.castCategory}
                        onChange={(e) => handleInputChange('castCategory', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                      >
                        <option value="OBC">OBC</option>
                        <option value="General">General</option>
                        <option value="SC">SC</option>
                        <option value="ST">ST</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-purple-700 font-semibold text-sm block mb-2">Member Type</label>
                      <select
                        value={formData.memberType}
                        onChange={(e) => handleInputChange('memberType', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                      >
                        <option value="Regular">Regular</option>
                        <option value="Associate">Associate</option>
                        <option value="Honorary">Honorary</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Division/RO and Branch */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Division/RO</label>
                  <select
                    value={formData.divisionRo}
                    onChange={(e) => handleInputChange('divisionRo', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="">Select...</option>
                  </select>
                </div>
                <div>
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Branch</label>
                  <select
                    value={formData.branch}
                    onChange={(e) => handleInputChange('branch', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="">Select...</option>
                  </select>
                </div>
              </div>

              {/* Nominee Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
                <div className="lg:col-span-4">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Nominee's Name</label>
                  <input
                    type="text"
                    value={formData.nomineeName}
                    onChange={(e) => handleInputChange('nomineeName', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
                <div className="lg:col-span-3">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Declaration Date</label>
                  <select
                    value={formData.declarationDate}
                    onChange={(e) => handleInputChange('declarationDate', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="01-Apr-2015">01-Apr-2015</option>
                  </select>
                </div>
                <div className="lg:col-span-5">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Remarks</label>
                  <textarea
                    value={formData.remarks}
                    onChange={(e) => handleInputChange('remarks', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm h-20 resize-none"
                  />
                </div>
              </div>

              {/* Nominee Address and Relation */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
                <div className="lg:col-span-4">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Nomineee Address</label>
                  <textarea
                    value={formData.nomineeAddress}
                    onChange={(e) => handleInputChange('nomineeAddress', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm h-16 resize-none"
                  />
                </div>
                <div className="lg:col-span-3">
                  <label className="text-purple-700 font-semibold text-sm block mb-2">Relation with Nominee</label>
                  <select
                    value={formData.relationWithNominee}
                    onChange={(e) => handleInputChange('relationWithNominee', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  >
                    <option value="">Select...</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Son">Son</option>
                    <option value="Daughter">Daughter</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Brother">Brother</option>
                    <option value="Sister">Sister</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-6 border-t border-slate-200">
                <button
                  type="button"
                  className="flex items-center gap-2 w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Form
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm"
                >
                  <Save className="w-4 h-4" />
                  Save Member
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberMaster;