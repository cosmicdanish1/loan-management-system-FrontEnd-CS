import React from 'react';
import { useMemberForm } from '../Hook/useMemberForm';
import type { MemberFormData, SelectOption } from '../interface/interface';

const MemberMaster: React.FC = () => {
  const { formData, handleInputChange } = useMemberForm();

  return (
    <div className="w-full max-w-7xl mx-auto bg-gray-100 min-h-screen p-4">

      {/* Main Form */}
      <div className="p-4">
        <div className="bg-white border border-gray-300 rounded-lg p-4">
          {/* Header */}
          <div className="bg-blue-500 text-white px-3 py-1 text-sm font-medium mb-4 rounded">
            Member Master
          </div>

          {/* Member Number and Active Status */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium w-24">Member Number</label>
              <input
                type="text"
                value={formData.memberNumber}
                onChange={(e) => handleInputChange('memberNumber', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-32"
              />
              <button className="px-2 py-1 bg-gray-200 border border-gray-300 text-sm">...</button>
            </div>
            <div className="text-blue-600 text-sm">(For New Member, Leave Blank Member Number)</div>
            <div className="ml-auto flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => handleInputChange('isActive', e.target.checked)}
              />
              <label className="text-sm font-medium">Active</label>
            </div>
          </div>

          {/* Name Fields */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">Member Name</label>
              <select
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              >
                <option value="Mr">Mr</option>
                <option value="Mrs">Mrs</option>
                <option value="Ms">Ms</option>
                <option value="Dr">Dr</option>
              </select>
            </div>
            <div className="col-span-3">
              <label className="text-sm text-gray-600 block mb-1">First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-3">
              <label className="text-sm text-gray-600 block mb-1">Middle Name</label>
              <input
                type="text"
                value={formData.middleName}
                onChange={(e) => handleInputChange('middleName', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-4">
              <label className="text-sm text-gray-600 block mb-1">Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
          </div>

          {/* Father's Name */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-2">
              <label className="text-sm font-medium">Father's Name</label>
            </div>
            <div className="col-span-10">
              <input
                type="text"
                value={formData.fatherName}
                onChange={(e) => handleInputChange('fatherName', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
          </div>

          {/* Gender, DOB, Age, and other fields */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-2">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={formData.gender === 'male'}
                    onChange={(e) => handleInputChange('gender', 'male')}
                  />
                  <span className="text-sm">Male</span>
                </label>
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={formData.gender === 'female'}
                    onChange={(e) => handleInputChange('gender', 'female')}
                  />
                  <span className="text-sm">Female</span>
                </label>
              </div>
            </div>
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Date Of Birth</label>
              <select
                value={formData.dateOfBirth}
                onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              >
                <option value="07-Feb-2003">07-Feb-2003</option>
              </select>
            </div>
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Monthly Contribution</label>
              <input
                type="text"
                value={formData.monthlyContribution}
                onChange={(e) => handleInputChange('monthlyContribution', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-4">
              <label className="text-sm font-medium block mb-1">Compulsatory Deposit</label>
              <input
                type="text"
                value={formData.compulsatoryDeposit}
                onChange={(e) => handleInputChange('compulsatoryDeposit', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
          </div>

          {/* Age, Designation, etc. */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-1">
              <label className="text-sm font-medium block mb-1">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => handleInputChange('age', parseInt(e.target.value) || 0)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Sr.No/EPF/P.NO.</label>
              <input
                type="text"
                value={formData.srNoEpfPfNo}
                onChange={(e) => handleInputChange('srNoEpfPfNo', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isInsured}
                  onChange={(e) => handleInputChange('isInsured', e.target.checked)}
                />
                <label className="text-sm font-medium">Whether Insured [Yes / No]</label>
              </div>
            </div>
            <div className="col-span-4">
              <label className="text-sm font-medium block mb-1">Amount Of Insurance</label>
              <input
                type="text"
                value={formData.amountOfInsurance}
                onChange={(e) => handleInputChange('amountOfInsurance', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
          </div>

          {/* Designation, Membership Date, etc. */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">Designation</label>
              <select
                value={formData.designation}
                onChange={(e) => handleInputChange('designation', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              >
                <option value="">Select...</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">Basic Pay</label>
              <input
                type="text"
                value={formData.basicPay}
                onChange={(e) => handleInputChange('basicPay', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-4">
              <label className="text-sm font-medium block mb-1">Mobile Number</label>
              <input
                type="text"
                value={formData.mobileNumber}
                onChange={(e) => handleInputChange('mobileNumber', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-4">
              <label className="text-sm font-medium block mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phoneNumber}
                onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
          </div>

          {/* Membership Date, Share Amount, Retirement Date */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">MembershipDate</label>
              <select
                value={formData.membershipDate}
                onChange={(e) => handleInputChange('membershipDate', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              >
                <option value="22-Aug-2025">22-Aug-2025</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">ShareAmt</label>
              <input
                type="text"
                value={formData.shareAmt}
                onChange={(e) => handleInputChange('shareAmt', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Retirement Date</label>
              <select
                value={formData.retirementDate}
                onChange={(e) => handleInputChange('retirementDate', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              >
                <option value="07-Feb-2003">07-Feb-2003</option>
              </select>
            </div>
          </div>

          {/* Department, PAN Card, etc. */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">Department</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">Aadhar No</label>
              <input
                type="text"
                value={formData.aadharNo}
                onChange={(e) => handleInputChange('aadharNo', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Branch MS No</label>
              <input
                type="text"
                value={formData.branchMsNo}
                onChange={(e) => handleInputChange('branchMsNo', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
          </div>

          {/* PenCard No and F.R.S Number */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">PenCard No</label>
              <input
                type="text"
                value={formData.panCardNo}
                onChange={(e) => handleInputChange('panCardNo', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium block mb-1">F.R.S Number</label>
              <input
                type="text"
                value={formData.frsNumber}
                onChange={(e) => handleInputChange('frsNumber', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
          </div>

          {/* Home Address Section */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-6">
              <label className="text-sm font-medium block mb-1">Home address</label>
              <textarea
                value={formData.homeAddress}
                onChange={(e) => handleInputChange('homeAddress', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full h-20 resize-none"
              />
            </div>
            <div className="col-span-6">
              <div className="grid grid-cols-2 gap-4 mb-2">
                <div>
                  <label className="text-sm font-medium block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="border border-gray-300 px-2 py-1 w-full"
                  >
                    <option value="Regular">Regular</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Date Of Withdrawl / Retire</label>
                  <select
                    value={formData.dateOfWithdrawRetire}
                    onChange={(e) => handleInputChange('dateOfWithdrawRetire', e.target.value)}
                    className="border border-gray-300 px-2 py-1 w-full"
                  >
                    <option value="07-Feb-2003">07-Feb-2003</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Cast Category</label>
                  <select
                    value={formData.castCategory}
                    onChange={(e) => handleInputChange('castCategory', e.target.value)}
                    className="border border-gray-300 px-2 py-1 w-full"
                  >
                    <option value="OBC">OBC</option>
                    <option value="General">General</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Member Type</label>
                  <select
                    value={formData.memberType}
                    onChange={(e) => handleInputChange('memberType', e.target.value)}
                    className="border border-gray-300 px-2 py-1 w-full"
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
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-sm font-medium block mb-1">Division/RO</label>
              <select
                value={formData.divisionRo}
                onChange={(e) => handleInputChange('divisionRo', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              >
                <option value="">Select...</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Branch</label>
              <select
                value={formData.branch}
                onChange={(e) => handleInputChange('branch', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              >
                <option value="">Select...</option>
              </select>
            </div>
          </div>

          {/* Nominee Section */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Nominee's Name</label>
              <input
                type="text"
                value={formData.nomineeName}
                onChange={(e) => handleInputChange('nomineeName', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              />
            </div>
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Declaration Date</label>
              <select
                value={formData.declarationDate}
                onChange={(e) => handleInputChange('declarationDate', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
              >
                <option value="22-Aug-2025">22-Aug-2025</option>
              </select>
            </div>
            <div className="col-span-6">
              <label className="text-sm font-medium block mb-1">Remarks</label>
              <textarea
                value={formData.remarks}
                onChange={(e) => handleInputChange('remarks', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full h-20 resize-none"
                placeholder=".."
              />
            </div>
          </div>

          {/* Nominee Address and Relation */}
          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Nomineee Address</label>
              <textarea
                value={formData.nomineeAddress}
                onChange={(e) => handleInputChange('nomineeAddress', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full h-16 resize-none"
              />
            </div>
            <div className="col-span-3">
              <label className="text-sm font-medium block mb-1">Relation with Nominee</label>
              <select
                value={formData.relationWithNominee}
                onChange={(e) => handleInputChange('relationWithNominee', e.target.value)}
                className="border border-gray-300 px-2 py-1 w-full"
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
            <div className="col-span-6">
              <div className="mt-8">
                <button className="border border-gray-400 px-8 py-2 bg-gray-100 hover:bg-gray-200">
                  Sign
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