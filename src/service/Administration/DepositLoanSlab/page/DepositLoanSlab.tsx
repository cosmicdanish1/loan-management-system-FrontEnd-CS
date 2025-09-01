// components/DepositInterestSlab.tsx

import React from 'react';
import { X } from 'lucide-react';
import useDepositSlab from '../hook/useDepositSlab';
import type { IDepositInterestSlabProps } from '../interface/depositSlab.interface';
import type { TableColumnConfig } from '../type/depositSlab.types';

const DepositLoanSlab: React.FC<IDepositInterestSlabProps> = ({ 
  onClose,
  initialDepositType,
  initialSlabDetails 
}) => {
  const {
    depositType,
    depositTypeOptions,
    filteredSlabDetails,
    handleDepositTypeChange,
    isLoading,
    error
  } = useDepositSlab(initialDepositType, initialSlabDetails);

  // Table column configuration
  const tableColumns: TableColumnConfig[] = [
    { key: 'srNo', header: 'Sr.No.', rowSpan: 2, align: 'center' },
    { key: 'amountFrom', header: 'Amount', subHeader: 'From', align: 'right' },
    { key: 'amountUpTo', header: 'Amount', subHeader: 'UpTo', align: 'right' },
    { key: 'periodFrom', header: 'Period', subHeader: 'From', align: 'center' },
    { key: 'periodUpTo', header: 'Period', subHeader: 'UpTo', align: 'center' },
    { key: 'unit', header: 'Unit', rowSpan: 2, align: 'center' },
    { key: 'rate', header: 'Rate', rowSpan: 2, align: 'right' },
    { key: 'prematureRate', header: 'Premature Rate', rowSpan: 2, align: 'right' },
    { key: 'applicableFrom', header: 'Applicable', subHeader: 'From', align: 'center' },
    { key: 'applicableUpTo', header: 'Applicable', subHeader: 'UpTo', align: 'center' }
  ];

  const renderTableHeader = () => {
    const mainHeaders: TableColumnConfig[] = [];
    const subHeaders: TableColumnConfig[] = [];

    tableColumns.forEach(col => {
      if (col.rowSpan === 2) {
        mainHeaders.push(col);
      } else if (col.subHeader) {
        const existingHeader = mainHeaders.find(h => h.header === col.header);
        if (!existingHeader) {
          mainHeaders.push({ ...col, colSpan: 2 });
        }
        subHeaders.push(col);
      }
    });

    return (
      <>
        <tr className="bg-gray-200">
          <th 
            rowSpan={2} 
            className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700"
          >
            Sr.No.
          </th>
          <th 
            colSpan={2} 
            className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700"
          >
            Amount
          </th>
          <th 
            colSpan={2} 
            className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700"
          >
            Period
          </th>
          <th 
            rowSpan={2} 
            className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700"
          >
            Unit
          </th>
          <th 
            rowSpan={2} 
            className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700"
          >
            Rate
          </th>
          <th 
            rowSpan={2} 
            className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700"
          >
            Premature<br />Rate
          </th>
          <th 
            colSpan={2} 
            className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700"
          >
            Applicable
          </th>
        </tr>
        <tr className="bg-gray-200">
          <th className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700">From</th>
          <th className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700">UpTo</th>
          <th className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700">From</th>
          <th className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700">UpTo</th>
          <th className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700">From</th>
          <th className="border border-gray-400 px-2 py-1 text-sm font-medium text-gray-700">UpTo</th>
        </tr>
      </>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-6xl h-[600px] rounded-sm shadow-xl">
        {/* Window Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-2 py-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-white/20 rounded-sm"></div>
            <span className="text-white text-sm font-medium">Deposit Interest Slab</span>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-red-600 px-2 py-0.5 rounded-sm transition-colors"
            aria-label="Close window"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-gray-100 h-full">
          {/* Slab Details Section */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Slab Details:</h2>
            
            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded mb-4">
                {error}
              </div>
            )}

            {/* Deposit Type Radio Buttons */}
            <div className="flex gap-8 mb-6">
              {depositTypeOptions.map(option => (
                <label 
                  key={option.value} 
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="depositType"
                    value={option.value}
                    checked={option.isActive}
                    onChange={() => handleDepositTypeChange(option.value)}
                    className="w-4 h-4"
                    disabled={isLoading}
                  />
                  <span className="text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>

            {/* Table */}
            <div className="bg-white border-2 border-gray-400 shadow-inner">
              {isLoading ? (
                <div className="flex items-center justify-center h-96">
                  <div className="text-gray-500">Loading...</div>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    {renderTableHeader()}
                  </thead>
                  <tbody>
                    {filteredSlabDetails.length > 0 ? (
                      filteredSlabDetails.map(detail => (
                        <tr key={detail.srNo} className="hover:bg-gray-50">
                          <td className="border border-gray-400 px-2 py-1 text-sm text-center">
                            {detail.srNo}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-right">
                            {detail.amountFrom}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-right">
                            {detail.amountUpTo}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-center">
                            {detail.periodFrom}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-center">
                            {detail.periodUpTo}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-center">
                            {detail.unit}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-right">
                            {detail.rate}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-right">
                            {detail.prematureRate}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-center">
                            {detail.applicableFrom}
                          </td>
                          <td className="border border-gray-400 px-2 py-1 text-sm text-center">
                            {detail.applicableUpTo}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={10} className="border border-gray-400 h-80 bg-white">
                          {/* Empty state - matches the screenshot */}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepositLoanSlab;