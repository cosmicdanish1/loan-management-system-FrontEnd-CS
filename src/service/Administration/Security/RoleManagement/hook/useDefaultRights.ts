// useDefaultRights.ts
import { useState, useEffect } from 'react';
import type {
    DefaultRightsFormData,
    MenuRight,
    UseDefaultRightsReturn
} from '../interface/types';

const defaultMenuRights: Omit<MenuRight, 'id' | 'isSelected' | 'isEnabled'>[] = [
  { code: '1.1', description: 'Cash Book (Receipt-wise Rough)' },
  { code: '1.2', description: 'Cash Book' },
  { code: '1.3', description: 'Day Book' },
  { code: '1.4', description: 'Day Book [SB]' },
  { code: '1.5', description: 'Consolidation of Daily A/c' },
  { code: '2', description: 'Financial Year Closing' },
  { code: '3', description: 'General Ledger' },
  { code: '4', description: 'Member Ledger Report' },
  { code: '5', description: 'Print Vouchers' },
  { code: '5.1', description: 'Receipt / Payment Voucher' },
  { code: '5.2', description: 'Journal / Transfer Voucher' },
  { code: '6', description: 'Wing / Office List' },
  { code: '7', description: 'Cash Book Monthly' },
  { code: '8', description: 'Detail Ledger' },
  { code: '9', description: 'Bank Detail Ledger' },
  { code: '10', description: 'Wing Offices' },
  { code: '11', description: 'P&L / Balance Sheet' },
  { code: '12', description: 'FD Statement' },
  { code: '13', description: 'Member Statement' },
  { code: '14', description: 'About' },
  { code: '15', description: 'Backup Database' },
  { code: '16', description: 'Calculator' },
  { code: '17', description: 'Change Loan Surety' },
  { code: '18', description: 'Change Member Office' },
  { code: '19', description: 'Change Password' },
  { code: '20', description: 'Configure User Level Default Rights' },
  { code: '21', description: 'Create / Modify Users' },
  { code: '22', description: 'Day End' },
  { code: '23', description: 'Demand Print Order' },
  { code: '24', description: 'Deposit / Loan Slab' },
  { code: '25', description: 'Dividend Payment' },
  { code: '26', description: 'FD / Interest Voucher Posting' },
  { code: '27', description: 'FD Withdrawal / Interest Payment' },
  { code: '28', description: 'FD/RD/SB Entry' },
  { code: '29', description: 'Voters / Withdrawal List' },
  { code: '30', description: 'Dividend Report' },
  { code: '31', description: 'Dividend Paid' },
  { code: '32', description: 'Define Trial Balance' },
  { code: '33', description: 'Open Trial Balance' },
  { code: '34', description: 'Define Balance Sheet' },
  { code: '35', description: 'Open Balance Sheet' },
  { code: '36', description: 'Label Printing' },
  { code: '37', description: 'Member Loan Detail' },
  { code: '38', description: 'Share Warrant Printing' },
  { code: '39', description: 'Member Detail Ledger' },
  { code: '40', description: 'Jotting Report' },
  { code: '41', description: 'Fixed Deposit' },
  { code: '42', description: 'Share' },
  { code: '43', description: 'Saving Statement' },
  { code: '44', description: 'RD Statement' },
  { code: '45', description: 'FD Receipt' },
  { code: '46', description: 'For RD A/c' },
  { code: '47', description: 'For SB A/c' },
  { code: '48', description: 'Generate' },
  { code: '49', description: 'Develop' },
  { code: '50', description: 'Head Addition / Modification' },
  { code: '51', description: 'Interest Calculation' },
  { code: '52', description: 'Interest Receivable / Received Statement' },
  { code: '53', description: 'Journal / Transfer Entry' },
  { code: '54', description: 'Loan Application' },
  { code: '55', description: 'Loan Payment' },
  { code: '56', description: 'Loan Scrutiny / Sanction' },
  { code: '57', description: 'Logout User' },
  { code: '58', description: 'Member Balance' },
  { code: '59', description: 'Member Master' },
  { code: '60', description: 'Modify Business Rules' },
  { code: '61', description: 'Modify FD A/c' },
  { code: '62', description: 'Modify Member Balance' },
  { code: '63', description: 'Modify Short Recovery' },
  { code: '64', description: 'Pass RD A/c' },
  { code: '65', description: 'Pass Transactions' },
  { code: '66', description: 'Payment Voucher Creation' },
  { code: '67', description: 'Print Members Demand List' },
  { code: '68', description: 'RD A/c Opening' },
  { code: '69', description: 'Receipt' },
  { code: '70', description: 'Saving [Receipt — Payment]' },
  { code: '71', description: 'Saving A/c Opening' },
  { code: '72', description: 'Update After Receipt' },
  { code: '73', description: 'Update Saving Interest' },
  { code: '74', description: 'Updation / Ledger Posting' },
  { code: '75', description: 'Voucher Payment' },
  { code: '76', description: 'Wing / Office Master' },
  { code: '77', description: 'Yearly TF Interest' },
  { code: '78', description: 'Surety Register' },
  { code: '79', description: 'Deposit Due Date Register' }
];

export const useDefaultRights = (): UseDefaultRightsReturn => {
  const [formData, setFormData] = useState<DefaultRightsFormData>({
    userLevel: '',
    menuRights: defaultMenuRights.map((right, index) => ({
      ...right,
      id: `right_${index}`,
      isSelected: false,
      isEnabled: true
    }))
  });

  const [selectedUserLevel, setSelectedUserLevel] = useState<string>('');

  useEffect(() => {
    // Auto-select rights based on user level
    if (selectedUserLevel) {
      const updatedRights = formData.menuRights.map(right => {
        let isSelected = false;
        
        switch (selectedUserLevel.toLowerCase()) {
          case 'admin':
            isSelected = true; // Admin gets all rights
            break;
          case 'manager':
            // Manager gets most rights except sensitive ones
            isSelected = !right.description.includes('Financial Year Closing');
            break;
          case 'user':
            // User gets basic rights
            isSelected = right.code.startsWith('1.') || right.code.startsWith('4.1');
            break;
          case 'guest':
            // Guest gets view-only rights
            isSelected = right.description.includes('Report') || 
                        right.description.includes('Ledger');
            break;
          default:
            isSelected = false;
        }
        
        return { ...right, isSelected };
      });

      setFormData(prev => ({
        ...prev,
        userLevel: selectedUserLevel,
        menuRights: updatedRights
      }));
    }
  }, [selectedUserLevel]);

  const updateUserLevel = (level: string) => {
    setSelectedUserLevel(level);
  };

  const toggleMenuRight = (rightId: string) => {
    setFormData(prev => ({
      ...prev,
      menuRights: prev.menuRights.map(right =>
        right.id === rightId 
          ? { ...right, isSelected: !right.isSelected }
          : right
      )
    }));
  };

  const toggleAllRights = (selectAll: boolean) => {
    setFormData(prev => ({
      ...prev,
      menuRights: prev.menuRights.map(right => ({
        ...right,
        isSelected: selectAll && right.isEnabled
      }))
    }));
  };

  const saveDefaultRights = () => {
    const selectedRights = formData.menuRights.filter(right => right.isSelected);
    console.log('Saving Default Rights for User Level:', formData.userLevel);
    console.log('Selected Rights:', selectedRights);
    
    // Here you would typically call an API to save the rights
    alert(`Default rights saved for ${formData.userLevel} user level!\nSelected ${selectedRights.length} rights.`);
  };

  const resetForm = () => {
    setFormData({
      userLevel: '',
      menuRights: defaultMenuRights.map((right, index) => ({
        ...right,
        id: `right_${index}`,
        isSelected: false,
        isEnabled: true
      }))
    });
    setSelectedUserLevel('');
  };

  const getSelectedRightsCount = (): number => {
    return formData.menuRights.filter(right => right.isSelected).length;
  };

  const getTotalRightsCount = (): number => {
    return formData.menuRights.length;
  };

  return {
    formData,
    selectedUserLevel,
    updateUserLevel,
    toggleMenuRight,
    toggleAllRights,
    saveDefaultRights,
    resetForm,
    getSelectedRightsCount,
    getTotalRightsCount
  };
};