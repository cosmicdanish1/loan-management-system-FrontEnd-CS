// page/MemberBalanceTransfer.tsx

import React from 'react';
import { useMemberBalanceTransfer } from '../hook/useMemberBalanceTransfer';
import MemberBalanceTransferForm from '../components/MemberBalanceTransferForm';

const MemberBalanceTransfer: React.FC = () => {
  const props = useMemberBalanceTransfer();

  return (
    <div className="h-screen bg-slate-50 overflow-hidden">
      <MemberBalanceTransferForm {...props} />
    </div>
  );
};

export default MemberBalanceTransfer;
