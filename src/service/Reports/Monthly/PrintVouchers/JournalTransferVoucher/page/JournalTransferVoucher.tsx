import React from 'react';
import useVoucher from '../hooks/useVoucher';

const JournalTransferVoucher: React.FC = () => {
  const {
    state,
    entries,
    error,
    addEntry,
    removeEntry,
    updateEntry,
    handleInputChange,
    handleSubmit,
    handlePrint,
    resetForm,
  } = useVoucher();

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-center">Search Transfer Voucher</h1>
      
      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}
      
      {/* Filters section */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <label className="mr-2 font-medium">Date</label>
          <input
            type="date"
            className="border rounded p-2"
            value={state.date}
            onChange={(e) => handleInputChange('date', e.target.value)}
          />
        </div>
        
        <div className="flex items-center">
          <label className="mr-2 font-medium">Voucher No.</label>
          <input
            type="text"
            className="border rounded p-2"
            value={state.voucherNo}
            onChange={(e) => handleInputChange('voucherNo', e.target.value)}
            required
          />
        </div>
      </div>
      
      {/* Voucher table */}
      <div className="mb-6 overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 p-2">Voucher No. *</th>
              <th className="border border-gray-300 p-2">Debit</th>
              <th className="border border-gray-300 p-2">Credit</th>
            </tr>
            <tr className="bg-gray-50">
              <th className="border border-gray-300 p-2">MBNO.</th>
              <th className="border border-gray-300 p-2">Name</th>
              <th className="border border-gray-300 p-2">Code</th>
              <th className="border border-gray-300 p-2">Name</th>
              <th className="border border-gray-300 p-2">Debit</th>
              <th className="border border-gray-300 p-2">Credit</th>
              <th className="border border-gray-300 p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className="border border-gray-300 p-1">
                  <input
                    type="text"
                    className="w-full p-1 border-none focus:ring-0"
                    value={entry.mbNo}
                    onChange={(e) => updateEntry(entry.id, 'mbNo', e.target.value)}
                  />
                </td>
                <td className="border border-gray-300 p-1">
                  <input
                    type="text"
                    className="w-full p-1 border-none focus:ring-0"
                    value={entry.name}
                    onChange={(e) => updateEntry(entry.id, 'name', e.target.value)}
                  />
                </td>
                <td className="border border-gray-300 p-1">
                  <input
                    type="text"
                    className="w-full p-1 border-none focus:ring-0"
                    value={entry.code}
                    onChange={(e) => updateEntry(entry.id, 'code', e.target.value)}
                  />
                </td>
                <td className="border border-gray-300 p-1">
                  <input
                    type="text"
                    className="w-full p-1 border-none focus:ring-0"
                    value={entry.name}
                    onChange={(e) => updateEntry(entry.id, 'name', e.target.value)}
                  />
                </td>
                <td className="border border-gray-300 p-1">
                  <input
                    type="number"
                    className="w-full p-1 border-none focus:ring-0 text-right"
                    value={entry.debit}
                    onChange={(e) => updateEntry(entry.id, 'debit', parseFloat(e.target.value) || 0)}
                  />
                </td>
                <td className="border border-gray-300 p-1">
                  <input
                    type="number"
                    className="w-full p-1 border-none focus:ring-0 text-right"
                    value={entry.credit}
                    onChange={(e) => updateEntry(entry.id, 'credit', parseFloat(e.target.value) || 0)}
                  />
                </td>
                <td className="border border-gray-300 p-1">
                  <button
                    type="button"
                    className="text-red-500 hover:text-red-700"
                    onClick={() => removeEntry(entry.id)}
                    disabled={entries.length <= 1}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <button
          type="button"
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          onClick={addEntry}
          disabled={state.isLoading}
        >
          Add Entry
        </button>
      </div>
      
      {/* Narration and Cheque No section */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block font-medium mb-2">Narration</label>
          <textarea
            className="w-full border rounded p-2"
            rows={3}
            value={state.narration}
            onChange={(e) => handleInputChange('narration', e.target.value)}
          />
        </div>
        
        <div>
          <label className="block font-medium mb-2">Cheque No.</label>
          <input
            type="text"
            className="w-full border rounded p-2"
            value={state.chequeNo}
            onChange={(e) => handleInputChange('chequeNo', e.target.value)}
          />
        </div>
      </div>
      
      {/* Action buttons */}
      <div className="flex justify-end space-x-4">
        <button 
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
          onClick={resetForm}
          disabled={state.isLoading}
        >
          Cancel
        </button>
        <button 
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          onClick={handleSubmit}
          disabled={state.isLoading}
        >
          {state.isLoading ? 'Saving...' : 'Save'}
        </button>
        <button 
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
          onClick={handlePrint}
          disabled={state.isLoading}
        >
          Print
        </button>
      </div>
    </div>
  );
};

export default JournalTransferVoucher;