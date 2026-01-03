// page/ModifyMemberBalance.tsx

import React from 'react';
import ModifyBalanceForm from '../components/ModifyBalanceForm';
import { useModifyMemberBalance } from '../hooks/useModifyMemberBalance';

const ModifyMemberBalance: React.FC = () => {
  const balanceProps = useModifyMemberBalance();

  const handleNestedChange = (field: string, key: string, value: string) => {
    balanceProps.setFormData((prev: any) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [key]: value
      }
    }));
  };

  return (
    <div className="h-screen bg-slate-50 overflow-hidden">
      <ModifyBalanceForm
        {...balanceProps}
        handleNestedChange={handleNestedChange}
      />
    </div>
  );
};

export default ModifyMemberBalance;
