import React from 'react';
import { useRDMaster } from '../hooks/useRDMaster';
import RDMasterForm from '../components/RDMasterForm';

const RdAccountOpening: React.FC = () => {
  const rdMasterProps = useRDMaster();

  return (
    <div className="h-screen bg-white overflow-auto">
      <RDMasterForm {...rdMasterProps} />
    </div>
  );
};

export default RdAccountOpening;
