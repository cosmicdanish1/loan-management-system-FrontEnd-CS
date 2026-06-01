import React, { useState, useEffect } from 'react';
import { Search, Save, RotateCcw } from 'lucide-react';
import { useMemberForm } from '../Hook/useMemberForm';
import { Modal } from 'antd';
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';
import { API_BASE_URL, getApiBaseUrl } from '../../../../services/apiVersionConfig';

const MemberMaster: React.FC = () => {
  const { formData, handleInputChange, resetForm, setFormValues } = useMemberForm();
  const [showLookupModal, setShowLookupModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingMember, setIsLoadingMember] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
    sticky?: boolean;   // if true, stays until user clicks ✕
    detail?: Record<string, string>; // structured fields for create-success card
  } | null>(null);

  // Auto-hide non-sticky notifications after 5 seconds
  useEffect(() => {
    if (notification && !notification.sticky) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);



  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
  };

  const handleSearchClick = () => {
    setShowLookupModal(true);
  };

  const validateForm = () => {
    const errors: string[] = [];

    // Required field validation
    if (!formData.firstName?.trim()) {
      errors.push('First Name is required');
    }
    // lastName is optional — legacy member_master.l_name is nullable
    if (!formData.divisionRo?.trim()) {
      errors.push('Division/RO is required');
    }

    // Age validation — DB column is varchar(2), max 2 digits = max 99
    // BUG FIX 7: was allowing 0–120, but values 100–120 cause a DB constraint error
    if (formData.age < 0 || formData.age > 99) {
      errors.push('Age must be between 0 and 99');
    }

    // Date validation
    if (formData.dateOfBirth) {
      const dob = new Date(formData.dateOfBirth);
      const today = new Date();
      if (dob > today) {
        errors.push('Date of Birth cannot be in the future');
      }
    }

    // Retirement date validation
    if (formData.retirementDate && formData.dateOfBirth) {
      const dob = new Date(formData.dateOfBirth);
      const retirement = new Date(formData.retirementDate);
      if (retirement <= dob) {
        errors.push('Retirement Date must be after Date of Birth');
      }
    }

    // Insurance validation
    if (formData.isInsured) {
      const insuranceAmount = parseFloat(formData.amountOfInsurance);
      if (!insuranceAmount || insuranceAmount <= 0) {
        errors.push('Insurance amount is required when member is insured');
      }
    }

    // Numeric field validation
    const numericFields = ['basicPay', 'shareAmt', 'monthlyContribution', 'compulsatoryDeposit', 'amountOfInsurance'];
    numericFields.forEach(field => {
      const value = formData[field as keyof typeof formData];
      if (value && isNaN(Number(value))) {
        errors.push(`${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} must be a valid number`);
      }
    });

    return errors;
  };

  const handleSave = async () => {

    try {
      setIsSaving(true);

      // Validate form
      const validationErrors = validateForm();
      if (validationErrors.length > 0) {
        showNotification('error', 'Please fix the following errors:\n' + validationErrors.join('\n'));
        return;
      }

      const memberDataToSave = { ...formData };
      const isNewMember = !formData.memberNumber;

      // BUG FIX 1: Removed pre-generation of member number from frontend.
      // The old code called GET /members/generate/member-number (increment #1) then sent
      // mbno:'auto' to save-member which called generateNextMemberNumber() again (increment #2).
      // This orphaned one sequence slot per create and the saved mbno differed from what
      // the user saw. Now we send mbno:'auto' and let the backend generate exactly once.
      // The generated number is read back from the RETURNING * response.
      const endpoint = '/members/save-member';
      const method = 'POST';

      // Map frontend form fields to legacy member_master column names
      // BUG FIX 3: present_address/permanent_address were mapped from non-existent
      //   'presentAddress'/'address' keys → always ''. Now uses formData.homeAddress.
      // BUG FIX 4: declare_date was mapped from 'declareDate' (typo) → always null.
      //   Correct field name is 'declarationDate'.
      // BUG FIX 5: nominee_relation was mapped from 'nomineeRelation' → always ''.
      //   Correct field name is 'relationWithNominee'.
      // BUG FIX 6: age used `formData.age || ''` — falsy for 0 → '' saved. Now uses String().
      // BUG FIX 9: wingno/officeno were mapped from non-existent wingNo/officeNo fields.
      //   Now derived from divisionRo (e.g. "1-BHILAI" → officeno=1, wingno="BHILAI").
      const [divisionPrefix, ...divisionRest] = formData.divisionRo.split('-');
      const parsedOfficeNo = parseInt(divisionPrefix, 10) || 0;
      const parsedWingNo = divisionRest.join('-').substring(0, 6) || formData.divisionRo.substring(0, 6) || '';

      const memberPayload: any = {
        mbno: isNewMember ? 'auto' : formData.memberNumber,
        prefix: formData.title || '',
        f_name: formData.firstName || '',
        m_name: formData.middleName || '',
        l_name: formData.lastName || '',
        sex: formData.gender === 'female' ? 'F' : 'M',
        desig: formData.designation || '',
        present_address: formData.homeAddress || '',        // BUG FIX 3
        permanent_address: formData.homeAddress || '',      // BUG FIX 3
        wingno: parsedWingNo,                               // BUG FIX 9
        officeno: parsedOfficeNo,                           // BUG FIX 9
        age: String(formData.age),                          // BUG FIX 6: was `formData.age || ''` (0 → '')
        dob: formData.dateOfBirth || null,
        dor: formData.retirementDate || null,
        supanuationdate: formData.dateOfWithdrawRetire || null,
        gross_salary: parseFloat(formData.monthlyContribution) || 0,
        basic_pay: parseFloat(formData.basicPay) || 0,
        compulsory_deposit: parseFloat(formData.compulsatoryDeposit) || 0,
        share_amount: parseFloat(formData.shareAmt) || 0,
        cast_category: formData.castCategory || '',
        nominee_name: formData.nomineeName || '',
        nominee_address: formData.nomineeAddress || '',
        nominee_relation: formData.relationWithNominee || '',  // BUG FIX 5
        declare_date: formData.declarationDate || null,        // BUG FIX 4
        memb_date: formData.membershipDate || null,
        pfno: formData.srNoEpfPfNo || '',
        lfno: '',
        flg_incometax: 'N',
        flg_insured: formData.isInsured ? 'Y' : 'N',
        insureamt: parseFloat(formData.amountOfInsurance) || 0,
        remarks: (formData.remarks || '').substring(0, 100), // BUG FIX 12: DB varchar(100)
        dept_name: formData.department || '',
        isactive: formData.isActive !== false ? 'Y' : 'N',
        flg_retire: formData.status === 'Retire' ? 'Y' : 'N',
        aadharno: formData.aadharNo || '',
        phoneno: formData.mobileNumber || '',
        pan_no: formData.panCardNo || '',
        frs_no: formData.frsNumber || '',
        fathers_name: formData.fatherName || '',
        branchmsno: formData.branchMsNo || formData.branch || '',
      };

      const response = await fetch(`${await getApiBaseUrl()}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
        },
        body: JSON.stringify(memberPayload),
      });

      if (response.ok) {
        const result = await response.json();

        // TransformInterceptor wraps all responses: { success, data: <controller_return> }.
        // saveMemberMaster service also wraps: { success, data: <pg_row> }.
        // Double-nested: result.data.data = the actual PostgreSQL RETURNING row.
        const savedDetails = result?.data?.data || result?.data || result;

        // Helper to get value from multiple possible keys (already defined in scope if we want, or just redefine)
        const getVal = (d: any, keys: string[]) => {
          for (const k of keys) {
            if (d[k] !== undefined && d[k] !== null) return d[k];
          }
          return undefined;
        };

        if (savedDetails) {
          setFormValues({
            memberNumber: getVal(savedDetails, ['memberNumber', 'member_no', 'memberNo', 'mbno']) || memberDataToSave.memberNumber,
            title: getVal(savedDetails, ['title', 'prefix']) || formData.title,
            firstName: getVal(savedDetails, ['firstName', 'first_name', 'f_name', 'memberName']) || formData.firstName,
            middleName: getVal(savedDetails, ['middleName', 'middle_name', 'm_name']) || formData.middleName,
            lastName: getVal(savedDetails, ['lastName', 'last_name', 'l_name']) || formData.lastName,
            fatherName: getVal(savedDetails, ['fatherName', 'father_name', 'f_name_father', 'fathers_name']) || formData.fatherName,
            gender: getVal(savedDetails, ['gender', 'sex'])?.toLowerCase() === 'f' ? 'female' : 'male',
            dateOfBirth: getVal(savedDetails, ['dateOfBirth', 'date_of_birth', 'dob']) || formData.dateOfBirth,
            age: getVal(savedDetails, ['age', 'memberAge']) || formData.age,
            designation: getVal(savedDetails, ['designation', 'designation_name', 'desig']) || formData.designation,
            membershipDate: getVal(savedDetails, ['membershipDate', 'membership_date', 'join_date', 'memb_date']) || formData.membershipDate,
            department: getVal(savedDetails, ['department', 'dept_name', 'dept']) || formData.department,
            panCardNo: getVal(savedDetails, ['panCardNo', 'pan_card_no', 'pan_no']) || formData.panCardNo,
            frsNumber: getVal(savedDetails, ['frsNumber', 'frs_number', 'frs_no']) || formData.frsNumber,
            srNoEpfPfNo: getVal(savedDetails, ['srNoEpfPfNo', 'sr_no', 'pf_no', 'epf_no', 'pfno']) || formData.srNoEpfPfNo,
            basicPay: getVal(savedDetails, ['basicPay', 'basic_pay', 'pay']) || formData.basicPay,
            shareAmt: getVal(savedDetails, ['shareAmt', 'share_amt', 'share_amount']) || formData.shareAmt,
            retirementDate: getVal(savedDetails, ['retirementDate', 'retirement_date', 'date_of_retirement', 'retired_date', 'date_of_retire', 'dor']) || formData.retirementDate,
            aadharNo: getVal(savedDetails, ['aadharNo', 'aadhar_no', 'uid_no', 'aadharno']) || formData.aadharNo,
            branchMsNo: getVal(savedDetails, ['branchMsNo', 'branch_ms_no', 'ms_no', 'branchmsno']) || formData.branchMsNo,
            monthlyContribution: getVal(savedDetails, ['monthlyContribution', 'monthly_contribution', 'contri']) || formData.monthlyContribution,
            compulsatoryDeposit: getVal(savedDetails, ['compulsatoryDeposit', 'compulsatory_deposit', 'comp_dep']) || formData.compulsatoryDeposit,
            isInsured: getVal(savedDetails, ['isInsured', 'is_insured', 'insured', 'flg_insured']) === 'Y' || getVal(savedDetails, ['isInsured', 'is_insured', 'insured', 'flg_insured']) === true,
            amountOfInsurance: getVal(savedDetails, ['amountOfInsurance', 'amount_of_insurance', 'insurance_amount', 'insureamt']) || formData.amountOfInsurance,
            mobileNumber: getVal(savedDetails, ['mobileNumber', 'mobile_no', 'cell_no']) || formData.mobileNumber,
            phoneNumber: getVal(savedDetails, ['phoneNumber', 'phone_no', 'tel_no', 'phoneno']) || formData.phoneNumber,
            homeAddress: getVal(savedDetails, ['homeAddress', 'home_address', 'address', 'present_address']) || formData.homeAddress,
            status: getVal(savedDetails, ['status', 'member_status', 'isactive']) === 'Y' && getVal(savedDetails, ['flg_retire']) === 'N' ? 'Regular' : (getVal(savedDetails, ['flg_retire']) === 'Y' ? 'Retire' : (getVal(savedDetails, ['status', 'member_status']) || formData.status)),
            castCategory: getVal(savedDetails, ['castCategory', 'cast_category', 'category', 'cat']) || formData.castCategory,
            dateOfWithdrawRetire: getVal(savedDetails, ['dateOfWithdrawRetire', 'withdraw_date', 'date_of_withdraw_retire', 'exit_date']) || formData.dateOfWithdrawRetire,
            memberType: getVal(savedDetails, ['memberType', 'member_type', 'type']) || formData.memberType,
            divisionRo: getVal(savedDetails, ['divisionRo', 'division_ro', 'office_name', 'office_no']) || formData.divisionRo,
            branch: getVal(savedDetails, ['branch', 'branch_name']) || formData.branch,
            nomineeName: getVal(savedDetails, ['nomineeName', 'nominee_name']) || formData.nomineeName,
            nomineeAddress: getVal(savedDetails, ['nomineeAddress', 'nominee_address']) || formData.nomineeAddress,
            relationWithNominee: getVal(savedDetails, ['relationWithNominee', 'relation_with_nominee', 'relation', 'nominee_relation']) || formData.relationWithNominee,
            declarationDate: getVal(savedDetails, ['declarationDate', 'declaration_date', 'declare_date']) || formData.declarationDate,
            remarks: getVal(savedDetails, ['remarks', 'remark']) || formData.remarks,
            isActive: getVal(savedDetails, ['isActive', 'is_active', 'active', 'isactive']) === 'Y' || getVal(savedDetails, ['isActive', 'is_active', 'active', 'isactive']) === true,
          });
        }

        if (isNewMember) {
          // BUG FIX 13: PostgreSQL RETURNING * uses column name 'mbno', not 'memberNumber'.
          const finalMemberNo = getVal(savedDetails, ['memberNumber', 'member_no', 'memberNo', 'mbno']) || memberDataToSave.memberNumber;
          const fullName = [formData.title, formData.firstName, formData.middleName, formData.lastName].filter(Boolean).join(' ');

          // Sticky structured notification — stays until user clicks ✕
          setNotification({
            type: 'success',
            message: 'Member Registration Successful',
            sticky: true,
            detail: {
              'Member No': finalMemberNo || '—',
              'Name': fullName,
              'Division/RO': formData.divisionRo,
              'Designation': formData.designation || '—',
              'Department': formData.department || '—',
              'Membership Date': formData.membershipDate || '—',
            },
          });
        } else {
          showNotification('success', 'Member updated successfully!');
        }
      } else {
        const error = await response.json();
        showNotification('error', 'Failed to save member: ' + (error.message || 'Unknown error'));
      }
    } catch (error) {
      showNotification('error', 'Error saving member. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    resetForm();
  };

  const handleMemberSelect = async (memberNo: string) => {
    setShowLookupModal(false);
    setIsLoadingMember(true);

    try {
      showNotification('info', `Loading member details for ${memberNo}...`);

      const response = await fetch(`${await getApiBaseUrl()}/members/details/${memberNo}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}` }
      });

      if (response.ok) {
        const responseData = await response.json();
        const memberDetails = responseData.data || responseData;

        // Helper to get value from multiple possible keys
        const getVal = (d: any, keys: string[]) => {
          for (const k of keys) {
            if (d[k] !== undefined && d[k] !== null) return d[k];
          }
          return undefined;
        };

        // Helper to format date value to yyyy-MM-dd for date inputs
        // Handles both plain 'YYYY-MM-DD' strings and ISO timestamps
        const fmtDate = (val: any): string => {
          if (!val) return '';
          try {
            // If already a plain date string YYYY-MM-DD, return as-is
            if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
            // For ISO timestamps, extract date part directly without timezone conversion
            if (typeof val === 'string' && val.includes('T')) {
              return val.split('T')[0] || '';
            }
            const d = new Date(val);
            if (isNaN(d.getTime())) return '';
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
          } catch { return ''; }
        };

        // Use setFormValues to update all fields at once
        setFormValues({
          memberNumber: (getVal(memberDetails, ['memberNumber', 'member_no', 'memberNo', 'mbno']) || memberNo) as string,
          title: getVal(memberDetails, ['title', 'prefix']) || 'Mr',
          firstName: getVal(memberDetails, ['firstName', 'first_name', 'f_name', 'memberName']) || '',
          middleName: getVal(memberDetails, ['middleName', 'middle_name', 'm_name']) || '',
          lastName: getVal(memberDetails, ['lastName', 'last_name', 'l_name']) || '',
          fatherName: getVal(memberDetails, ['fatherName', 'father_name', 'f_name_father', 'fathers_name']) || '',
          gender: getVal(memberDetails, ['gender', 'sex'])?.toLowerCase() === 'f' ? 'female' : 'male',
          dateOfBirth: fmtDate(getVal(memberDetails, ['dateOfBirth', 'date_of_birth', 'dob'])),
          age: getVal(memberDetails, ['age', 'memberAge']) || 0,
          designation: getVal(memberDetails, ['designation', 'designation_name', 'desig']) || '',
          membershipDate: fmtDate(getVal(memberDetails, ['membershipDate', 'membership_date', 'join_date', 'memb_date'])),
          department: getVal(memberDetails, ['department', 'dept_name', 'dept']) || '',
          panCardNo: getVal(memberDetails, ['panCardNo', 'pan_card_no', 'pan_no']) || '',
          frsNumber: getVal(memberDetails, ['frsNumber', 'frs_number', 'frs_no']) || '',
          srNoEpfPfNo: getVal(memberDetails, ['srNoEpfPfNo', 'sr_no', 'pf_no', 'epf_no', 'pfno']) || '',
          basicPay: getVal(memberDetails, ['basicPay', 'basic_pay', 'pay']) || '0',
          shareAmt: getVal(memberDetails, ['shareAmt', 'share_amt', 'share_amount']) || '0',
          retirementDate: fmtDate(getVal(memberDetails, ['retirementDate', 'retirement_date', 'date_of_retirement', 'retired_date', 'date_of_retire', 'dor'])),
          aadharNo: getVal(memberDetails, ['aadharNo', 'aadhar_no', 'uid_no', 'aadharno']) || '',
          branchMsNo: getVal(memberDetails, ['branchMsNo', 'branch_ms_no', 'ms_no', 'branchmsno']) || '',
          monthlyContribution: String(getVal(memberDetails, ['monthlyContribution', 'monthly_contribution', 'gross_salary']) || '0'),
          compulsatoryDeposit: String(getVal(memberDetails, ['compulsatoryDeposit', 'compulsatory_deposit', 'compulsory_deposit']) || '0'),
          isInsured: getVal(memberDetails, ['isInsured', 'is_insured', 'insured', 'flg_insured']) === 'Y' || getVal(memberDetails, ['isInsured', 'is_insured', 'insured', 'flg_insured']) === true,
          amountOfInsurance: getVal(memberDetails, ['amountOfInsurance', 'amount_of_insurance', 'insurance_amount', 'insureamt']) || '0',
          mobileNumber: getVal(memberDetails, ['mobileNumber', 'mobile_no', 'cell_no']) || '',
          phoneNumber: getVal(memberDetails, ['phoneNumber', 'phone_no', 'tel_no', 'phoneno']) || '',
          homeAddress: getVal(memberDetails, ['homeAddress', 'home_address', 'address', 'present_address']) || '',
          status: getVal(memberDetails, ['status', 'member_status', 'isactive']) === 'Y' && getVal(memberDetails, ['flg_retire']) === 'N' ? 'Regular' : (getVal(memberDetails, ['flg_retire']) === 'Y' ? 'Retire' : (getVal(memberDetails, ['status', 'member_status']) || 'Regular')),
          castCategory: getVal(memberDetails, ['castCategory', 'cast_category', 'category', 'cat']) || 'General',
          dateOfWithdrawRetire: fmtDate(getVal(memberDetails, ['dateOfWithdrawRetire', 'withdraw_date', 'supanuationdate', 'date_of_withdraw_retire', 'exit_date'])),
          declarationDate: fmtDate(getVal(memberDetails, ['declarationDate', 'declaration_date', 'declare_date'])),
          memberType: getVal(memberDetails, ['memberType', 'member_type', 'type']) || 'Regular',
          // Reconstruct dropdown value from officeno+wingno stored in DB (e.g. 3+"RISALI" → "3-RISALI")
          divisionRo: (() => {
            const off = memberDetails.officeno;
            const wing = memberDetails.wingno;
            if (off && wing) return `${off}-${wing}`;
            return getVal(memberDetails, ['divisionRo', 'division_ro', 'office_name']) || '';
          })(),
          branch: getVal(memberDetails, ['branch', 'branch_name', 'branchmsno']) || '',
          nomineeName: getVal(memberDetails, ['nomineeName', 'nominee_name']) || '',
          nomineeAddress: getVal(memberDetails, ['nomineeAddress', 'nominee_address']) || '',
          relationWithNominee: getVal(memberDetails, ['relationWithNominee', 'relation_with_nominee', 'relation', 'nominee_relation']) || '',
          remarks: getVal(memberDetails, ['remarks', 'remark']) || '',
          isActive: getVal(memberDetails, ['isActive', 'is_active', 'active', 'isactive']) === 'Y' || getVal(memberDetails, ['isActive', 'is_active', 'active', 'isactive']) === true,
        });

        showNotification('success', `Member details loaded successfully for ${memberNo}`);
      } else {
        const errorText = await response.text();
        showNotification('error', 'Failed to fetch member details: ' + errorText);
      }
    } catch (error) {
      showNotification('error', 'Error fetching member details: ' + (error as Error).message);
    } finally {
      setIsLoadingMember(false);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-xl border-l-4 ${notification.type === 'success'
          ? 'bg-green-50 border-green-500 text-green-800'
          : notification.type === 'error'
            ? 'bg-red-50 border-red-500 text-red-800'
            : 'bg-blue-50 border-blue-500 text-blue-800'
          }`} style={{ minWidth: 320, maxWidth: 420 }}>
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <div className={`font-black text-sm uppercase tracking-wide ${notification.type === 'success' ? 'text-green-800' :
                notification.type === 'error' ? 'text-red-800' : 'text-blue-800'
                }`}>
                {notification.type === 'success' ? '✅ ' : notification.type === 'error' ? '❌ ' : 'ℹ️ '}
                {notification.message}
              </div>
              {/* Structured detail card for create-success */}
              {notification.detail && (
                <div className="mt-2 bg-white rounded-md p-2 border border-green-200 space-y-1">
                  {Object.entries(notification.detail).map(([k, v]) => (
                    <div key={k} className="flex gap-2 text-xs">
                      <span className="text-gray-500 font-semibold w-28 shrink-0">{k}:</span>
                      <span className={`font-black ${k === 'Member No' ? 'text-blue-700 text-sm' : 'text-gray-800'}`}>{v}</span>
                    </div>
                  ))}
                </div>
              )}
              {!notification.detail && (
                <div className="text-xs mt-1 whitespace-pre-line">
                  {notification.message}
                </div>
              )}
            </div>
            <button
              onClick={() => setNotification(null)}
              className="ml-2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 p-1 overflow-auto bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-7xl mx-auto">
          {/* Member Information Card */}
          <div className="border-2 border-blue-500 rounded p-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md mb-1.5">
            {/* Top Row: Badge, Member Number, Search, Active */}
            <div className="flex flex-col lg:flex-row lg:items-center gap-1.5 mb-1.5">
              <span className="bg-blue-600 text-white px-2 py-1 rounded text-[10px] font-black shadow-md inline-block uppercase tracking-wide">
                Member Information
              </span>

              <div className="flex items-center gap-1.5">
                <label className="text-blue-800 font-black text-[10px] whitespace-nowrap uppercase">Member No:</label>
                <input
                  type="text"
                  value={formData.memberNumber}
                  onChange={(e) => handleInputChange('memberNumber', e.target.value)}
                  className="px-2 py-1 border-2 border-blue-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-[10px] font-bold w-24"
                  placeholder="Auto"
                />
                <button
                  onClick={handleSearchClick}
                  disabled={isLoadingMember}
                  className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] font-black transition-all shadow-md flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
                >
                  {isLoadingMember ? (
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Search className="w-3 h-3" />
                  )}
                  <span>{isLoadingMember ? 'Load' : 'Search'}</span>
                </button>
              </div>

              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wide ${formData.memberNumber
                ? 'bg-green-100 text-green-800 border-2 border-green-400'
                : 'bg-blue-100 text-blue-800 border-2 border-blue-400'
                }`}>
                {formData.memberNumber ? '📝 Edit' : '🆕 New'}
              </span>

              <div className="lg:ml-auto flex items-center gap-1.5 bg-white px-2 py-1 rounded border-2 border-green-500 shadow-md">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => handleInputChange('isActive', e.target.checked)}
                  className="w-3.5 h-3.5 text-green-600 border-green-400 rounded focus:ring-green-600"
                />
                <label className="text-green-800 font-black text-[10px] whitespace-nowrap uppercase">Active</label>
              </div>
            </div>

            {/* Name Fields Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5">
              <div className="lg:col-span-2">
                <label className="text-blue-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Title</label>
                <select
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-blue-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-[10px] font-bold shadow-sm"
                >
                  <option value="Mr">Mr</option>
                  <option value="Mrs">Mrs</option>
                  <option value="Ms">Ms</option>
                  <option value="Smt.">Smt.</option>
                  <option value="Dr">Dr</option>
                </select>
              </div>
              <div className="lg:col-span-3">
                <label className="text-blue-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">First Name *</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-blue-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-[10px] font-bold shadow-sm"
                  placeholder="Enter first name"
                />
              </div>
              <div className="lg:col-span-3">
                <label className="text-blue-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Middle Name</label>
                <input
                  type="text"
                  value={formData.middleName}
                  onChange={(e) => handleInputChange('middleName', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-blue-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-[10px] font-bold shadow-sm"
                  placeholder="Enter middle name"
                />
              </div>
              <div className="lg:col-span-4">
                <label className="text-blue-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Last Name *</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-blue-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-[10px] font-bold shadow-sm"
                  placeholder="Enter last name"
                />
              </div>
            </div>
          </div>

          {/* Personal & Employment Details Card */}
          <div className="border-2 border-purple-500 rounded p-1.5 bg-gradient-to-r from-purple-50 to-pink-50 shadow-md mb-1.5">
            <h3 className="text-[10px] font-black text-purple-900 mb-1.5 flex items-center gap-1.5">
              <span className="bg-purple-600 text-white px-2 py-1 rounded text-[9px] uppercase tracking-wide">Personal & Employment</span>
            </h3>

            {/* Row 1: Gender, DOB, Age, Monthly Contribution, Compulsary Deposit */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 mb-1.5">
              <div className="lg:col-span-2">
                <label className="text-purple-800 font-black text-[9px] block mb-1 uppercase tracking-wide">Gender</label>
                <div className="flex gap-1.5">
                  <label className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border-2 border-purple-400 shadow-sm">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={formData.gender === 'male'}
                      onChange={() => handleInputChange('gender', 'male')}
                      className="w-2.5 h-2.5 text-purple-600 border-slate-300 focus:ring-purple-500"
                    />
                    <span className="text-purple-800 font-black text-[9px] uppercase">Male</span>
                  </label>
                  <label className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border-2 border-purple-400 shadow-sm">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={formData.gender === 'female'}
                      onChange={() => handleInputChange('gender', 'female')}
                      className="w-2.5 h-2.5 text-purple-600 border-slate-300 focus:ring-purple-500"
                    />
                    <span className="text-purple-800 font-black text-[9px] uppercase">Female</span>
                  </label>
                </div>
              </div>
              <div className="lg:col-span-2">
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Date Of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => {
                    const dob = e.target.value;
                    handleInputChange('dateOfBirth', dob);

                    // Auto-calculate age when DOB changes
                    if (dob) {
                      const today = new Date();
                      const birthDate = new Date(dob);
                      let age = today.getFullYear() - birthDate.getFullYear();
                      const monthDiff = today.getMonth() - birthDate.getMonth();

                      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                        age--;
                      }

                      handleInputChange('age', age);
                    }
                  }}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                />
              </div>
              <div className="lg:col-span-1">
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Age</label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => handleInputChange('age', parseInt(e.target.value) || 0)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-gray-50 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                  placeholder="Auto"
                  title="Age is auto-calculated from Date of Birth"
                />
              </div>
              <div className="lg:col-span-3">
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Monthly Contrib.</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.monthlyContribution}
                  onChange={(e) => handleInputChange('monthlyContribution', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                  placeholder="0.00"
                />
              </div>
              <div className="lg:col-span-4">
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Compulsary Dep.</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.compulsatoryDeposit}
                  onChange={(e) => handleInputChange('compulsatoryDeposit', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Row 2: Sr.No, Designation, Basic Pay, ShareAmt, Insurance */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 mb-1.5">
              <div className="lg:col-span-2">
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Sr.No/EPF/P.NO</label>
                <input
                  type="text"
                  value={formData.srNoEpfPfNo}
                  onChange={(e) => handleInputChange('srNoEpfPfNo', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Designation</label>
                <select
                  value={formData.designation}
                  onChange={(e) => handleInputChange('designation', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                >
                  <option value="">Select...</option>
                  <option value="A./M.">A./M.</option>
                  <option value="A./ASST">A./ASST</option>
                  <option value="T.A.">T.A.</option>
                  <option value="CHEMIST">CHEMIST</option>
                  <option value="A./MAN">A./MAN</option>
                  <option value="A./MGR">A./MGR</option>
                  <option value="A./T.A.">A./T.A.</option>
                  <option value="C.O">C.O</option>
                  <option value="A.C.T.">A.C.T.</option>
                  <option value="A.C.T.A.">A.C.T.A.</option>
                  <option value="C.T.(P)">C.T.(P)</option>
                  <option value="A.G.M.">A.G.M.</option>
                  <option value="A.M.">A.M.</option>
                  <option value="A.M.(BOE)">A.M.(BOE)</option>
                  <option value="A.MGR">A.MGR</option>
                  <option value="A.MGR.">A.MGR.</option>
                  {/* BUG FIX 10: Removed duplicate A.M.(BOE) option that was here */}
                  <option value="A.SSTT.">A.SSTT.</option>
                  <option value="A.T">A.T</option>
                  <option value="A.TYP">A.TYP</option>
                  <option value="A.TY.">A.TY.</option>
                  <option value="ACO">ACO</option>
                  <option value="ACJSA">ACJSA</option>
                  <option value="ACT">ACT</option>
                  <option value="ACT (BO)">ACT (BO)</option>
                  <option value="ACT (T)">ACT (T)</option>
                  <option value="ACT-SB">ACT-SB</option>
                  <option value="ACT-S-3">ACT-S-3</option>
                  <option value="ACT(T)">ACT(T)</option>
                  <option value="ACTT">ACTT</option>
                  <option value="ACTTA">ACTTA</option>
                  <option value="ADD. CMO">ADD. CMO</option>
                  <option value="AFSO">AFSO</option>
                  <option value="AG">AG</option>
                  <option value="AGM">AGM</option>
                  <option value="AM">AM</option>
                  <option value="AMGR">AMGR</option>
                  <option value="ASST">ASST</option>
                  <option value="ASST - MANAGER">ASST - MANAGER</option>
                  <option value="ASST MGR">ASST MGR</option>
                  <option value="ASST MANAGER">ASST MANAGER</option>
                  <option value="ASST. MANAGER">ASST. MANAGER</option>
                  <option value="ASST. NURSING">ASST. NURSING</option>
                  <option value="ASSTT">ASSTT</option>
                  <option value="ASSTT MANAGER">ASSTT MANAGER</option>
                  <option value="ASSTT TEACHER">ASSTT TEACHER</option>
                  <option value="ASSTT. MANAGER">ASSTT. MANAGER</option>
                  <option value="ASSTT. TYPIST">ASSTT. TYPIST</option>
                  <option value="ASTT MGR">ASTT MGR</option>
                  <option value="ATDDT">ATDDT</option>
                  <option value="ATDTT">ATDTT</option>
                  <option value="ATT">ATT</option>
                  <option value="ATT.">ATT.</option>
                  <option value="ATTDD">ATTDD</option>
                  <option value="ATTDT">ATTDT</option>
                  <option value="ATTDIT">ATTDIT</option>
                  <option value="ATTSDT">ATTSDT</option>
                  <option value="AV.OPR/SR.TECH">AV.OPR/SR.TECH</option>
                  <option value="BLASTER">BLASTER</option>
                  <option value="BR.MGR">BR.MGR</option>
                  <option value="BURNER">BURNER</option>
                  <option value="C MAN">C MAN</option>
                  <option value="C MA">C MA</option>
                  <option value="C OPR">C OPR</option>
                  <option value="EC R OPERATOR">EC R OPERATOR</option>
                  <option value="C/ATTDT">C/ATTDT</option>
                  <option value="C/A">C/A</option>
                  <option value="C.M.">C.M.</option>
                  <option value="C.M OPR.">C.M OPR.</option>
                  <option value="C.M. TECH">C.M. TECH</option>
                  <option value="C.M.O">C.M.O</option>
                  <option value="C.MAN">C.MAN</option>
                  <option value="C.MAN M-TECH">C.MAN M-TECH</option>
                  <option value="C.MAN/M.TECH">C.MAN/M.TECH</option>
                  <option value="C.MAN,SR.TECH">C.MAN,SR.TECH</option>
                  <option value="C.OPR.">C.OPR.</option>
                  <option value="C.R.OPERATOR">C.R.OPERATOR</option>
                  <option value="C.T.T.">C.T.T.</option>
                  <option value="CASTE">CASTE</option>
                  <option value="CASTER">CASTER</option>
                  <option value="CHARGE MAN">CHARGE MAN</option>
                  <option value="CHARGEMAN">CHARGEMAN</option>
                  <option value="CHEKAR">CHEKAR</option>
                  <option value="CHIF MEDIGAL OFFIC">CHIF MEDIGAL OFFIC</option>
                  <option value="HM">HM</option>
                  <option value="CHOUK">CHOUK</option>
                  <option value="CHOWKIDAR">CHOWKIDAR</option>
                  <option value="CHR">CHR</option>
                  <option value="F MASTER OP">F MASTER OP</option>
                  <option value="CLEARK">CLEARK</option>
                  <option value="CLERK">CLERK</option>
                  <option value="CM">CM</option>
                  <option value="CM OPERATOR">CM OPERATOR</option>
                  <option value="CM OPRATOR">CM OPRATOR</option>
                  <option value="CM/SOPT">CM/SOPT</option>
                  <option value="CMO">CMO</option>
                  <option value="CO-ORD">CO-ORD</option>
                  <option value="COGGER">COGGER</option>
                  <option value="CORD">CORD</option>
                  <option value="CONT.CO CC">CONT.CO CC</option>
                  <option value="D DE">D DE</option>
                  <option value="DEPUTY MANAGER">DEPUTY MANAGER</option>
                  <option value="DERING">DERING</option>
                  <option value="DGM">DGM</option>
                  <option value="DOOR FITTER">DOOR FITTER</option>
                  <option value="DP MGR.">DP MGR.</option>
                  <option value="DPR">DPR</option>
                  <option value="DREBER">DREBER</option>
                  <option value="DRIVER">DRIVER</option>
                  <option value="D/P">D/P</option>
                  <option value="D.P.C.">D.P.C.</option>
                  <option value="D.P.R.">D.P.R.</option>
                  <option value="DY. MGR">DY. MGR</option>
                  <option value="E/HAND">E/HAND</option>
                  <option value="ELE. FITTER">ELE. FITTER</option>
                  <option value="ELE./FITT.">ELE./FITT.</option>
                  <option value="ELEC">ELEC</option>
                  <option value="ELECT">ELECT</option>
                  <option value="ELECT.">ELECT.</option>
                  <option value="ELECTRICIAN">ELECTRICIAN</option>
                  <option value="EME OPR.">EME OPR.</option>
                  <option value="F MAN">F MAN</option>
                  <option value="F/MAN">F/MAN</option>
                  <option value="F/A">F/A</option>
                  <option value="FARRASH">FARRASH</option>
                  <option value="FED">FED</option>
                  <option value="FIRE MAN">FIRE MAN</option>
                  <option value="FIRE OFFICER">FIRE OFFICER</option>
                  <option value="FITTER">FITTER</option>
                  <option value="FM-FED">FM-FED</option>
                  <option value="FORMINST">FORMINST</option>
                  <option value="FSOG MAN">FSOG MAN</option>
                  <option value="G/MAN">G/MAN</option>
                  <option value="GENERAL MANAGER">GENERAL MANAGER</option>
                  <option value="GM">GM</option>
                  <option value="GR.">GR.</option>
                  <option value="H/A">H/A</option>
                  <option value="H.A.">H.A.</option>
                  <option value="H.ATTDT">H.ATTDT</option>
                  <option value="H.B.">H.B.</option>
                  <option value="H.E.Z.A.">H.E.Z.A.</option>
                  <option value="H.MAN">H.MAN</option>
                  <option value="H.S.K.">H.S.K.</option>
                  <option value="HA">HA</option>
                  <option value="HA NURSING">HA NURSING</option>
                  <option value="HATTDT">HATTDT</option>
                  <option value="HELPER">HELPER</option>
                  <option value="HOSPITAL ATTDT">HOSPITAL ATTDT</option>
                  <option value="I TECH.">I TECH.</option>
                  <option value="INSPECTOR">INSPECTOR</option>
                  <option value="INST/TECH">INST/TECH</option>
                  <option value="INST. TECH">INST. TECH</option>
                  <option value="JE.MGR">JE.MGR</option>
                  <option value="JGR">JGR</option>
                  <option value="JMT - LAB">JMT - LAB</option>
                  <option value="JR.ASST">JR.ASST</option>
                  <option value="JR.MGR">JR.MGR</option>
                  <option value="JR.OPR">JR.OPR</option>
                  <option value="JR.PLANNER">JR.PLANNER</option>
                  <option value="JR.STAFF">JR.STAFF</option>
                  <option value="JSN(T)">JSN(T)</option>
                  <option value="JSA">JSA</option>
                  <option value="KHALASI">KHALASI</option>
                  <option value="KHALSI">KHALSI</option>
                  <option value="LAB ASSTT">LAB ASSTT</option>
                  <option value="LAB ATTD.">LAB ATTD.</option>
                  <option value="LAB TECH">LAB TECH</option>
                  <option value="LECTURER">LECTURER</option>
                  <option value="LFM">LFM</option>
                  <option value="LOCO OPR">LOCO OPR</option>
                  <option value="L/MAN">L/MAN</option>
                  <option value="L/FM">L/FM</option>
                  <option value="MAG.">MAG.</option>
                  <option value="MALI">MALI</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="MASTER OPR">MASTER OPR</option>
                  <option value="MAZDOOR">MAZDOOR</option>
                  <option value="MEDICAL TECHNOLO">MEDICAL TECHNOLO</option>
                  <option value="ME">ME</option>
                  <option value="MESON">MESON</option>
                  <option value="MGR">MGR</option>
                  <option value="MINING MATE">MINING MATE</option>
                  <option value="MLO/OCI">MLO/OCI</option>
                  <option value="MOCT">MOCT</option>
                  <option value="MOPR">MOPR</option>
                  <option value="MT">MT</option>
                  <option value="MTA">MTA</option>
                  <option value="MTO">MTO</option>
                  <option value="N/S">N/S</option>
                  <option value="N.S.S">N.S.S</option>
                  <option value="NURSE STAFF">NURSE STAFF</option>
                  <option value="NURSING ATTND">NURSING ATTND</option>
                  <option value="NURSING SISTER">NURSING SISTER</option>
                  <option value="O.A.">O.A.</option>
                  <option value="O.C.M">O.C.M</option>
                  <option value="O.C.T">O.C.T</option>
                  <option value="O.C.T.(T)">O.C.T.(T)</option>
                  <option value="O.OPR.">O.OPR.</option>
                  <option value="OCT">OCT</option>
                  <option value="OCT (T)">OCT (T)</option>
                  <option value="OPER.">OPER.</option>
                  <option value="OPERATO">OPERATO</option>
                  <option value="OPR">OPR</option>
                  <option value="OPR.">OPR.</option>
                  <option value="OPTV">OPTV</option>
                  <option value="P.A">P.A</option>
                  <option value="P.ATTD">P.ATTD</option>
                  <option value="P.CHOW">P.CHOW</option>
                  <option value="P.G ASSTT">P.G ASSTT</option>
                  <option value="P/MARKAR">P/MARKAR</option>
                  <option value="PECN">PECN</option>
                  <option value="PEON">PEON</option>
                  <option value="PHARM">PHARM</option>
                  <option value="PHARMACIST">PHARMACIST</option>
                  <option value="PLANNER">PLANNER</option>
                  <option value="PLANT ATTDT">PLANT ATTDT</option>
                  <option value="PLUMBER">PLUMBER</option>
                  <option value="R ASSTT">R ASSTT</option>
                  <option value="RAIL/PROSE">RAIL/PROSE</option>
                  <option value="RECORDER">RECORDER</option>
                  <option value="RIGGER">RIGGER</option>
                  <option value="RMI">RMI</option>
                  <option value="ROOM BOY">ROOM BOY</option>
                  <option value="S/A">S/A</option>
                  <option value="S/ASST">S/ASST</option>
                  <option value="S/ATTDT">S/ATTDT</option>
                  <option value="S.C">S.C</option>
                  <option value="S.K">S.K</option>
                  <option value="S MANAGER">S MANAGER</option>
                  <option value="S OCT">S OCT</option>
                  <option value="S/TECH">S/TECH</option>
                  <option value="SAPULAR">SAPULAR</option>
                  <option value="SCHOOL ATTDT">SCHOOL ATTDT</option>
                  <option value="SEC.OFFICER">SEC.OFFICER</option>
                  <option value="SEC INCH.">SEC INCH.</option>
                  <option value="SECTION OFFICER">SECTION OFFICER</option>
                  <option value="SEMPLER">SEMPLER</option>
                  <option value="SHIPPER">SHIPPER</option>
                  <option value="SMS II">SMS II</option>
                  <option value="SO">SO</option>
                  <option value="SOT">SOT</option>
                  <option value="SPORTS COORDINATOR">SPORTS COORDINATOR</option>
                  <option value="SR A S">SR A S</option>
                  <option value="SR ASTT">SR ASTT</option>
                  <option value="SR LOCO OPR">SR LOCO OPR</option>
                  <option value="SR MANAGER">SR MANAGER</option>
                  <option value="SR OPR">SR OPR</option>
                  <option value="SR TECH">SR TECH</option>
                  <option value="STAFF NURSE">STAFF NURSE</option>
                  <option value="STORE KEEPAR">STORE KEEPAR</option>
                  <option value="SUPERVISAR">SUPERVISAR</option>
                  <option value="SURVEYOR">SURVEYOR</option>
                  <option value="SWEEPER">SWEEPER</option>
                  <option value="T MAN">T MAN</option>
                  <option value="T/MAN">T/MAN</option>
                  <option value="T.O.T">T.O.T</option>
                  <option value="T.O.T.">T.O.T.</option>
                  <option value="TTP">TTP</option>
                  <option value="TECH">TECH</option>
                  <option value="TECHNICIAN">TECHNICIAN</option>
                  <option value="TEACHER">TEACHER</option>
                  <option value="TO">TO</option>
                  <option value="TT">TT</option>
                  <option value="R MAN">R MAN</option>
                  <option value="TURNER">TURNER</option>
                  <option value="V.A">V.A</option>
                  <option value="V.OPERATOR">V.OPERATOR</option>
                  <option value="V/ATTDT">V/ATTDT</option>
                  <option value="V/OPR">V/OPR</option>
                  <option value="V.I.P">V.I.P</option>
                  <option value="W/G">W/G</option>
                  <option value="WAP">WAP</option>
                  <option value="WELDER">WELDER</option>
                  <option value="WG">WG</option>
                  <option value="WGC">WGC</option>
                  <option value="W./ATTDT">W./ATTDT</option>
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Basic Pay</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.basicPay}
                  onChange={(e) => handleInputChange('basicPay', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                  placeholder="0.00"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">ShareAmt</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.shareAmt}
                  onChange={(e) => handleInputChange('shareAmt', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                  placeholder="0.00"
                />
              </div>
              <div className="lg:col-span-2">
                <div className={`flex items-center gap-1.5 mt-4 px-1.5 py-1 rounded border-2 shadow-sm transition-all ${formData.isInsured
                  ? 'bg-orange-50 border-orange-500'
                  : 'bg-white border-orange-400'
                  }`}>
                  <input
                    type="checkbox"
                    checked={formData.isInsured}
                    onChange={(e) => {
                      const isInsured = e.target.checked;
                      handleInputChange('isInsured', isInsured);
                      if (!isInsured) {
                        handleInputChange('amountOfInsurance', '0');
                      }
                    }}
                    className="w-3 h-3 text-orange-600 border-slate-300 rounded focus:ring-orange-500"
                  />
                  <label className="text-orange-800 font-black text-[9px] uppercase tracking-wide">
                    Insured {formData.isInsured && '✓'}
                  </label>
                </div>
              </div>
              <div className="lg:col-span-2">
                <label className={`font-black text-[9px] block mb-0.5 uppercase tracking-wide ${formData.isInsured ? 'text-purple-800' : 'text-gray-400'
                  }`}>
                  Insurance Amt {formData.isInsured && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.amountOfInsurance}
                  onChange={(e) => handleInputChange('amountOfInsurance', e.target.value)}
                  disabled={!formData.isInsured}
                  className={`w-full px-1.5 py-1 border-2 rounded shadow-sm focus:outline-none text-[10px] font-bold transition-all ${formData.isInsured
                    ? 'border-purple-400 bg-white focus:ring-2 focus:ring-purple-600'
                    : 'border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  placeholder={formData.isInsured ? "0.00" : "Check 'Insured'"}
                  title={formData.isInsured ? "Enter the insurance amount" : "Please check 'Insured' checkbox first"}
                />
                {!formData.isInsured && (
                  <p className="text-[8px] text-gray-500 mt-0.5">
                    💡 Check "Insured" to enable
                  </p>
                )}
              </div>
            </div>

            {/* Row 3: Membership Date, Retirement Date, Department */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-1.5">
              <div>
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Membership Date</label>
                <input
                  type="date"
                  value={formData.membershipDate}
                  onChange={(e) => handleInputChange('membershipDate', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                />
              </div>
              <div>
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Retirement Date</label>
                <input
                  type="date"
                  value={formData.retirementDate}
                  onChange={(e) => handleInputChange('retirementDate', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                />
              </div>
              <div>
                <label className="text-purple-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => handleInputChange('department', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-purple-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600 text-[10px] font-bold"
                />
              </div>
            </div>
          </div>

          {/* Address & Status Details Card */}
          <div className="border-2 border-green-500 rounded p-1.5 bg-gradient-to-r from-green-50 to-emerald-50 shadow-md mb-1.5">
            <h3 className="text-[10px] font-black text-green-900 mb-1.5 flex items-center gap-1.5">
              <span className="bg-green-600 text-white px-2 py-1 rounded text-[9px] uppercase tracking-wide">Address & Status</span>
            </h3>

            {/* Row 1: Home Address, Status, Date Withdrawl/Retire */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 mb-1.5">
              <div className="lg:col-span-6">
                <label className="text-green-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Home Address</label>
                <textarea
                  value={formData.homeAddress}
                  onChange={(e) => handleInputChange('homeAddress', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-green-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 text-[10px] font-bold h-16 resize-none"
                  placeholder="Enter complete home address..."
                />
              </div>
              <div className="lg:col-span-3">
                <label className="text-green-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-green-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 text-[10px] font-bold"
                >
                  <option value="Regular">Regular</option>
                  <option value="Retire">Retire</option>
                  <option value="Withdrawl">Withdrawl</option>
                  <option value="Expire">Expire</option>
                </select>
              </div>
              <div className="lg:col-span-3">
                <label className="text-green-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Date Withdrawl/Retire</label>
                <input
                  type="date"
                  value={formData.dateOfWithdrawRetire}
                  onChange={(e) => handleInputChange('dateOfWithdrawRetire', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-green-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 text-[10px] font-bold"
                />
              </div>
            </div>

            {/* Row 2: Cast Category and Member Type */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-1.5">
              <div>
                <label className="text-green-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Cast Category</label>
                <select
                  value={formData.castCategory}
                  onChange={(e) => handleInputChange('castCategory', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-green-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 text-[10px] font-bold"
                >
                  <option value="OBC">OBC</option>
                  <option value="General">General</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </div>
              <div>
                <label className="text-green-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Member Type</label>
                <select
                  value={formData.memberType}
                  onChange={(e) => handleInputChange('memberType', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-green-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 text-[10px] font-bold"
                >
                  <option value="Regular">Regular</option>
                  <option value="Other">Other</option>
                  <option value="Nominal">Nominal</option>
                  <option value="Co-Op Member">Co-Op Member</option>
                  <option value="Well Wisher Member">Well Wisher Member</option>
                </select>
              </div>
            </div>
          </div>

          {/* Organization & Nominee Details Card */}
          <div className="border-2 border-orange-500 rounded p-1.5 bg-gradient-to-r from-orange-50 to-amber-50 shadow-md mb-1.5">
            <h3 className="text-[10px] font-black text-orange-900 mb-1.5 flex items-center gap-1.5">
              <span className="bg-orange-600 text-white px-2 py-1 rounded text-[9px] uppercase tracking-wide">Organization & Nominee</span>
            </h3>

            {/* Division/RO and Branch */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-1.5 mb-1.5">
              <div>
                <label className="text-orange-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Division/RO *</label>
                <select
                  value={formData.divisionRo}
                  onChange={(e) => handleInputChange('divisionRo', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-orange-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-600 text-[10px] font-bold"
                >
                  <option value="">Select...</option>
                  <option value="1-BHILAI">1-BHILAI</option>
                  <option value="BHILAI">BHILAI</option>
                  <option value="2-POWER HOUSE">2-POWER HOUSE</option>
                  <option value="POWER HOUSE">POWER HOUSE</option>
                  <option value="3-RISALI">3-RISALI</option>
                  <option value="RISALI">RISALI</option>
                  <option value="4-NANDINI">4-NANDINI</option>
                  <option value="NANDINI">NANDINI</option>
                  <option value="5-DALLI RAJHRA">5-DALLI RAJHRA</option>
                  <option value="DALLI RAJHRA">DALLI RAJHRA</option>
                  <option value="6-MECON">6-MECON</option>
                  <option value="MECON">MECON</option>
                </select>
              </div>
              <div>
                <label className="text-orange-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Branch</label>
                <select
                  value={formData.branch}
                  onChange={(e) => handleInputChange('branch', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-orange-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-600 text-[10px] font-bold"
                >
                  <option value="">Select...</option>
                  <option value="1-BHILAI">1-BHILAI</option>
                  <option value="BHILAI">BHILAI</option>
                  <option value="2-POWER HOUSE">2-POWER HOUSE</option>
                  <option value="POWER HOUSE">POWER HOUSE</option>
                  <option value="3-RISALI">3-RISALI</option>
                  <option value="RISALI">RISALI</option>
                  <option value="4-NANDINI">4-NANDINI</option>
                  <option value="NANDINI">NANDINI</option>
                  <option value="5-DALLI RAJHRA">5-DALLI RAJHRA</option>
                  <option value="DALLI RAJHRA">DALLI RAJHRA</option>
                  <option value="6-MECON">6-MECON</option>
                  <option value="MECON">MECON</option>
                </select>
              </div>
            </div>

            {/* Nominee Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5">
              <div className="lg:col-span-3">
                <label className="text-orange-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Nominee's Name</label>
                <input
                  type="text"
                  value={formData.nomineeName}
                  onChange={(e) => handleInputChange('nomineeName', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-orange-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-orange-600 text-[10px] font-bold"
                />
              </div>
              <div className="lg:col-span-3">
                <label className="text-orange-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Nominee Address</label>
                <input
                  type="text"
                  value={formData.nomineeAddress}
                  onChange={(e) => handleInputChange('nomineeAddress', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-orange-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-orange-600 text-[10px] font-bold"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="text-orange-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Relation</label>
                <select
                  value={formData.relationWithNominee}
                  onChange={(e) => handleInputChange('relationWithNominee', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-orange-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-orange-600 text-[10px] font-bold"
                >
                  <option value="">Select...</option>
                  <option value="Wife">Wife</option>
                  <option value="Husband">Husband</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Brother">Brother</option>
                  <option value="Sister">Sister</option>
                  <option value="Nephew">Nephew</option>
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="text-orange-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Declaration Date</label>
                <input
                  type="date"
                  value={formData.declarationDate}
                  onChange={(e) => handleInputChange('declarationDate', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-orange-400 rounded bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-600 text-[10px] font-bold"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="text-orange-800 font-black text-[9px] block mb-0.5 uppercase tracking-wide">Remarks</label>
                <input
                  type="text"
                  value={formData.remarks}
                  onChange={(e) => handleInputChange('remarks', e.target.value)}
                  className="w-full px-1.5 py-1 border-2 border-orange-400 rounded bg-white focus:outline-none focus:ring-2 focus:ring-orange-600 text-[10px] font-bold"
                />
              </div>
            </div>

          </div>

          {/* Action Buttons Card */}
          <div className="border-2 border-slate-500 rounded p-1.5 bg-gradient-to-r from-slate-50 to-gray-50 shadow-md">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-1.5">
              <button
                type="button"
                onClick={handleReset}
                disabled={isSaving}
                className="flex items-center justify-center gap-1.5 w-full sm:w-40 px-4 py-1.5 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-black rounded shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 text-[10px] uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center justify-center gap-1.5 w-full sm:w-40 px-4 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-black rounded shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 text-[10px] uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <Save className="w-3 h-3" />
                <span>
                  {isSaving
                    ? 'Saving...'
                    : formData.memberNumber
                      ? 'Update'
                      : 'Create'
                  }
                </span>
              </button>




            </div>
          </div>
        </div>
      </div>
      {/* Member Lookup Modal */}
      <Modal
        open={showLookupModal}
        onCancel={() => setShowLookupModal(false)}
        footer={null}
        width={800}
        bodyStyle={{ padding: 0 }}
        closable={false}
        destroyOnClose
      >
        <MemberLookup
          isModal={true}
          onSelect={(member) => {
            handleMemberSelect(member.memberNo);
            setShowLookupModal(false);
          }}
          onClose={() => setShowLookupModal(false)}
        />
      </Modal>


    </div>
  );
};

export default MemberMaster;