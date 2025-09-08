import React from 'react';
import useVoucher from '../hooks/useVoucher';

const ReceiptPaymentVoucher: React.FC = () => {
  const {
    // State
    date,
    voucherNo,
    vchrType,
    memberNo,
    mode,
    narration,
    chequeNo,
    bank,
    chequeDate,
    totalAmount,
    entries,
    error,
    isLoading,
    
    // Setters
    setDate,
    setVoucherNo,
    setVchrType,
    setMemberNo,
    setMode,
    setNarration,
    setChequeNo,
    setBank,
    setChequeDate,
    
    // Actions
    addEntry,
    updateEntry,
    removeEntry,
    handleSubmit,
    printVoucher,
    exportToPDF,
    calculateTotal,
  } = useVoucher();
  
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await handleSubmit();
    if (success) {
      // Handle success (e.g., show success message)
      console.log('Voucher submitted successfully');
    }
  };

  return (
    <div className="w-full max-w-5xl border rounded p-4 shadow-md bg-white">
      <h2 className="text-sm font-semibold mb-3">Print Voucher</h2>
      
      {error && (
        <div className="mb-4 p-2 bg-red-100 border-l-4 border-red-500 text-red-700">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmitForm}>
        {/* Top Fields */}
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div className="flex items-center gap-3">
            <label className="font-medium text-red-700 w-20">Date</label>
            <input
              type="date"
              className="border px-2 py-1 rounded"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center gap-3">
            <label className="font-medium text-red-700 w-28">Voucher No.</label>
            <input
              type="text"
              className="border px-2 py-1 rounded w-40"
              value={voucherNo}
              onChange={(e) => setVoucherNo(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Vchr Type / Mode */}
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div className="flex items-center gap-3">
            <label className="font-medium text-red-700 w-28">Vchr Type *</label>
            <select
              className="border px-2 py-1 rounded w-40"
              value={vchrType}
              onChange={(e) => setVchrType(e.target.value)}
              required
            >
              <option value="">Select Type</option>
              <option value="Receipt">Receipt</option>
              <option value="Payment">Payment</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <label className="font-medium text-red-700 w-20">Mode *</label>
            <select
              className="border px-2 py-1 rounded w-40"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              required
            >
              <option value="">Select Mode</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </div>

        {/* Member No / Narration */}
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div className="flex items-center gap-3">
            <label className="font-medium text-red-700 w-28">Member No. *</label>
            <div className="relative flex-1">
              <input
                type="text"
                className="border px-2 py-1 rounded w-full"
                value={memberNo}
                onChange={(e) => setMemberNo(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute right-1 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-700"
                title="Find Member"
              >
                🔍
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="font-medium text-red-700 w-20">Narration *</label>
            <input
              type="text"
              className="border px-2 py-1 rounded flex-1"
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Cheque / Bank / Cheque Date / Total Amount */}
        {mode === 'Cheque' && (
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div className="flex items-center gap-3">
              <label className="font-medium w-28">Cheque No *</label>
              <input
                type="text"
                className="border px-2 py-1 rounded w-40"
                value={chequeNo}
                onChange={(e) => setChequeNo(e.target.value)}
                required={mode === 'Cheque'}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="font-medium w-20">Bank *</label>
              <input
                type="text"
                className="border px-2 py-1 rounded w-40"
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                required={mode === 'Cheque'}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="font-medium w-28">Cheque Date *</label>
              <input
                type="date"
                className="border px-2 py-1 rounded"
                value={chequeDate}
                onChange={(e) => setChequeDate(e.target.value)}
                required={mode === 'Cheque'}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end mb-3">
          <div className="flex items-center gap-3">
            <span className="font-medium">Total Amount:</span>
            <span className="text-lg font-bold">₹{parseFloat(totalAmount || '0').toFixed(2)}</span>
          </div>
        </div>

        {/* Table */}
        <div className="border rounded overflow-hidden mt-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-2 py-2 w-16">#</th>
                  <th className="border px-2 py-2 min-w-40">Head of Account *</th>
                  <th className="border px-2 py-2 min-w-40">Description</th>
                  <th className="border px-2 py-2 w-32">Debit</th>
                  <th className="border px-2 py-2 w-32">Credit</th>
                  <th className="border px-2 py-2 w-20">Action</th>
                </tr>
              </thead>
              <tbody>
                {entries.length > 0 ? (
                  entries.map((entry, index) => (
                    <tr key={entry.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="border px-2 py-2 text-center">{index + 1}</td>
                      <td className="border px-2 py-1">
                        <div className="relative">
                          <input
                            type="text"
                            className="w-full border rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-200"
                            value={entry.head}
                            onChange={(e) => updateEntry(entry.id, 'head', e.target.value)}
                            required
                          />
                        </div>
                      </td>
                      <td className="border px-2 py-1">
                        <input
                          type="text"
                          className="w-full border rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-200"
                          value={entry.description}
                          onChange={(e) => updateEntry(entry.id, 'description', e.target.value)}
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <input
                          type="number"
                          className="w-full border rounded px-2 py-1 text-sm text-right focus:ring-2 focus:ring-blue-200"
                          value={entry.payment || ''}
                          onChange={(e) => updateEntry(entry.id, 'payment', parseFloat(e.target.value) || 0)}
                          onBlur={calculateTotal}
                          step="0.01"
                          min="0"
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <input
                          type="number"
                          className="w-full border rounded px-2 py-1 text-sm text-right focus:ring-2 focus:ring-blue-200"
                          value={entry.receipt || ''}
                          onChange={(e) => updateEntry(entry.id, 'receipt', parseFloat(e.target.value) || 0)}
                          onBlur={calculateTotal}
                          step="0.01"
                          min="0"
                        />
                      </td>
                      <td className="border px-2 py-1 text-center">
                        <button
                          type="button"
                          onClick={() => removeEntry(entry.id)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove row"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="border px-4 py-8 text-center text-gray-500">
                      No entries added. Click the button below to add a new entry.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-2 bg-gray-50 border-t">
            <button
              type="button"
              onClick={addEntry}
              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium px-3 py-1.5 rounded hover:bg-blue-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Row
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between mt-6">
          <div className="space-x-2">
            <button
              type="button"
              onClick={printVoucher}
              className="flex items-center gap-1 px-4 py-2 rounded bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              disabled={isLoading}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print
            </button>
            <button
              type="button"
              onClick={exportToPDF}
              className="flex items-center gap-1 px-4 py-2 rounded bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              disabled={isLoading}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Export to PDF
            </button>
          </div>
          
          <div className="space-x-2">
            <button
              type="button"
              className="px-6 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={isLoading || entries.length === 0}
            >
              {isLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : 'Save Voucher'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ReceiptPaymentVoucher;
