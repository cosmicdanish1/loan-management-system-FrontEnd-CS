import React from 'react';
import { useJournalEntry } from '../hooks/useJournalEntry';
import { formatCurrency } from '../../../../utils/formatters';

export const JournalTransferEntry: React.FC = () => {
  const {
    formData,
    errors,
    updateField,
    updateRow,
    addRow,
    removeRow,
    resetForm,
    handleSubmit
  } = useJournalEntry();

  const { voucherNo, transferType, narration, chequeNo, rows } = formData;

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white rounded-2xl shadow-md">
      <h2 className="text-xl font-semibold mb-6">Journal / Transfer Entry</h2>

      {/* Header Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Voucher Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Voucher No. <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={voucherNo}
            onChange={(e) => updateField('voucherNo', e.target.value)}
            className={`border rounded-md w-full p-2 ${errors.voucherNo ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="Enter voucher number"
          />
          {errors.voucherNo && (
            <p className="mt-1 text-sm text-red-600">{errors.voucherNo}</p>
          )}
        </div>

        {/* Transfer Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transfer Type
          </label>
          <div className="flex gap-6">
            <label className="flex items-center">
              <input
                type="radio"
                className="h-4 w-4 text-blue-600"
                checked={transferType === 'headToHead'}
                onChange={() => updateField('transferType', 'headToHead')}
              />
              <span className="ml-2 text-gray-700">Head-To-Head Transfer</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                className="h-4 w-4 text-blue-600"
                checked={transferType === 'memberToMember'}
                onChange={() => updateField('transferType', 'memberToMember')}
              />
              <span className="ml-2 text-gray-700">Member-To-Member Transfer</span>
            </label>
          </div>
        </div>
      </div>

      {/* Entries Table */}
      <div className="mb-6">
        <div className="overflow-x-auto">
          <table className="min-w-full border rounded-lg overflow-hidden">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  MBNO
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Account Name
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Debit
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credit
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  RD / SD Sr
                </th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rows.map((row, rowIndex) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 whitespace-nowrap">
                    <input
                      type="text"
                      value={row.mbNo}
                      onChange={(e) => updateRow(row.id, 'mbNo', e.target.value)}
                      className="w-full p-1 border rounded"
                      placeholder="MBNO"
                    />
                    {errors[`row-${rowIndex}-mbNo`] && (
                      <p className="text-xs text-red-600">{errors[`row-${rowIndex}-mbNo`]}</p>
                    )}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                      className="w-full p-1 border rounded"
                      placeholder="Name"
                    />
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <input
                      type="text"
                      value={row.code}
                      onChange={(e) => updateRow(row.id, 'code', e.target.value)}
                      className="w-full p-1 border rounded"
                      placeholder="Code"
                    />
                    {errors[`row-${rowIndex}-code`] && (
                      <p className="text-xs text-red-600">{errors[`row-${rowIndex}-code`]}</p>
                    )}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <input
                      type="text"
                      value={row.accountName}
                      onChange={(e) => updateRow(row.id, 'accountName', e.target.value)}
                      className="w-full p-1 border rounded"
                      placeholder="Account Name"
                    />
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-right">
                    <input
                      type="number"
                      value={row.debit || ''}
                      onChange={(e) => updateRow(row.id, 'debit', parseFloat(e.target.value) || 0)}
                      className="w-24 p-1 border rounded text-right"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                    {errors[`row-${rowIndex}-amount`] && (
                      <p className="text-xs text-red-600">{errors[`row-${rowIndex}-amount`]}</p>
                    )}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-right">
                    <input
                      type="number"
                      value={row.credit || ''}
                      onChange={(e) => updateRow(row.id, 'credit', parseFloat(e.target.value) || 0)}
                      className="w-24 p-1 border rounded text-right"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <input
                      type="text"
                      value={row.rdSdSr}
                      onChange={(e) => updateRow(row.id, 'rdSdSr', e.target.value)}
                      className="w-full p-1 border rounded"
                      placeholder="RD/SD Sr"
                    />
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="text-red-600 hover:text-red-900"
                      disabled={rows.length <= 1}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={8} className="px-4 py-2">
                  <button
                    type="button"
                    onClick={addRow}
                    className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800"
                  >
                    + Add Row
                  </button>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        {errors.rows && (
          <p className="mt-1 text-sm text-red-600">{errors.rows}</p>
        )}
        {errors.balance && (
          <p className="mt-1 text-sm text-red-600">{errors.balance}</p>
        )}
      </div>

      {/* Footer Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Narration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Narration
          </label>
          <textarea
            value={narration}
            onChange={(e) => updateField('narration', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            rows={3}
            placeholder="Enter narration..."
          />
        </div>

        {/* Cheque No and Totals */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cheque No.
            </label>
            <input
              type="text"
              value={chequeNo}
              onChange={(e) => updateField('chequeNo', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="Enter cheque number"
            />
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between mb-2">
              <span className="font-medium">Total Debit:</span>
              <span className="font-semibold">
                {formatCurrency(rows.reduce((sum, row) => sum + (row.debit || 0), 0))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Total Credit:</span>
              <span className="font-semibold">
                {formatCurrency(rows.reduce((sum, row) => sum + (row.credit || 0), 0))}
              </span>
            </div>
            {errors.balance && (
              <div className="mt-2 text-sm text-red-600">
                {errors.balance}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex justify-end space-x-3">
        <button
          type="button"
          onClick={resetForm}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          Save Journal Entry
        </button>
      </div>
    </div>
  );
};

export default JournalTransferEntry;
