import React from 'react';
import { useRDMaster } from '../hooks/useRDMaster';
import RDMasterForm from '../components/RDMasterForm';

const RdAccountOpening: React.FC = () => {
  const rdMasterProps = useRDMaster();
  
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <RDMasterForm {...rdMasterProps} />
    </div>
  );
};

export default RdAccountOpening;