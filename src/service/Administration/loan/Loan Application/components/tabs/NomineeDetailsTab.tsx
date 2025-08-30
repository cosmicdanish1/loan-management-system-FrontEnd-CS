// NomineeDetailsTab.tsx
import React from 'react';
import DataTable from './DataTable';
import { type NomineeDetail, type TableColumn } from '../../types';
import { getRelationOptions } from '../../utils/utilsloanApplication';

interface NomineeDetailsTabProps {
  nomineeDetails: NomineeDetail[];
  onNomineeDetailsChange: (details: NomineeDetail[]) => void;
}

const NomineeDetailsTab: React.FC<NomineeDetailsTabProps> = ({
  nomineeDetails,
  onNomineeDetailsChange
}) => {
  const nomineeColumns: TableColumn<NomineeDetail>[] = [
    { 
      key: 'name', 
      header: 'Name', 
      type: 'text', 
      width: '250px', 
      required: true 
    },
    { 
      key: 'address', 
      header: 'Address', 
      type: 'text', 
      width: '300px', 
      required: true 
    },
    { 
      key: 'age', 
      header: 'Age', 
      type: 'number', 
      width: '100px', 
      required: true 
    },
    { 
      key: 'relation', 
      header: 'Relation', 
      type: 'select', 
      width: '150px', 
      required: true,
      options: getRelationOptions()
    }
  ];

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Nominee Details</h3>
        <span className="text-sm text-gray-500">
          Add nominee information for loan application
        </span>
      </div>
      
      <DataTable
        data={nomineeDetails}
        columns={nomineeColumns}
        onDataChange={onNomineeDetailsChange}
        showAddButton={true}
      />
    </div>
  );
};

export default NomineeDetailsTab;