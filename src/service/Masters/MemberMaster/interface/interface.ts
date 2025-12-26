// Types and Interfaces for Member Master Form
export interface MemberFormData {
  memberNumber: string;
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  fatherName: string;
  gender: 'male' | 'female';
  dateOfBirth: string;
  age: number;
  designation: string;
  membershipDate: string;
  department: string;
  panCardNo: string;
  frsNumber: string;
  srNoEpfPfNo: string;
  basicPay: string;
  shareAmt: string;
  retirementDate: string;
  aadharNo: string;
  branchMsNo: string;
  monthlyContribution: string;
  compulsatoryDeposit: string;
  isInsured: boolean;
  amountOfInsurance: string;
  mobileNumber: string;
  phoneNumber: string;
  homeAddress: string;
  status: string;
  castCategory: string;
  dateOfWithdrawRetire: string;
  memberType: string;
  divisionRo: string;
  branch: string;
  nomineeName: string;
  nomineeAddress: string;
  relationWithNominee: string;
  declarationDate: string;
  remarks: string;
  isActive: boolean;
}

export interface SelectOption {
  value: string;
  label: string;
}

// Form field options
export const titleOptions: SelectOption[] = [
  { value: 'Mr', label: 'Mr' },
  { value: 'Mrs', label: 'Mrs' },
  { value: 'Ms', label: 'Ms' },
  { value: 'Dr', label: 'Dr' }
];

export const statusOptions: SelectOption[] = [
  { value: 'Regular', label: 'Regular' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Suspended', label: 'Suspended' }
];

export const castCategoryOptions: SelectOption[] = [
  { value: 'OBC', label: 'OBC' },
  { value: 'General', label: 'General' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' }
];

export const memberTypeOptions: SelectOption[] = [
  { value: 'Regular', label: 'Regular' },
  { value: 'Associate', label: 'Associate' },
  { value: 'Honorary', label: 'Honorary' }
];

export const relationOptions: SelectOption[] = [
  { value: 'Spouse', label: 'Spouse' },
  { value: 'Son', label: 'Son' },
  { value: 'Daughter', label: 'Daughter' },
  { value: 'Father', label: 'Father' },
  { value: 'Mother', label: 'Mother' },
  { value: 'Brother', label: 'Brother' },
  { value: 'Sister', label: 'Sister' }
];

// Default form values
export const defaultFormValues: MemberFormData = {
  memberNumber: '',
  title: 'Mr',
  firstName: '',
  middleName: '',
  lastName: '',
  fatherName: '',
  gender: 'male',
  dateOfBirth: new Date().toISOString().split('T')[0] || '',
  age: 0,
  designation: '',
  membershipDate: new Date().toISOString().split('T')[0] || '',
  department: '',
  panCardNo: '',
  frsNumber: '',
  srNoEpfPfNo: '',
  basicPay: '',
  shareAmt: '',
  retirementDate: new Date().toISOString().split('T')[0] || '',
  aadharNo: '',
  branchMsNo: '',
  monthlyContribution: '',
  compulsatoryDeposit: '',
  isInsured: false,
  amountOfInsurance: '',
  mobileNumber: '',
  phoneNumber: '',
  homeAddress: '',
  status: 'Regular',
  castCategory: 'OBC',
  dateOfWithdrawRetire: new Date().toISOString().split('T')[0] || '',
  memberType: 'Regular',
  divisionRo: '',
  branch: '',
  nomineeName: '',
  nomineeAddress: '',
  relationWithNominee: '',
  declarationDate: new Date().toISOString().split('T')[0] || '',
  remarks: '',
  isActive: true
};
