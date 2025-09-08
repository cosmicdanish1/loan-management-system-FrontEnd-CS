import React from 'react';
import useGeneralLedger from '../hooks/useGeneralLedger';

const GeneralLedger: React.FC = () => {
  const {
    headName,
    memberNumber,
    fromDate,
    toDate,
    outputType,
    error,
    isLoading,
    ledgerData,
    setHeadName,
    setMemberNumber,
    setFromDate,
    setToDate,
    setOutputType,
    fetchLedgerData,
    printLedger,
    exportToExcel
  } = useGeneralLedger();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLedgerData();
  };

  return (
    <div className="w-full max-w-5xl border rounded p-4 shadow-md bg-white">
      <h2 className="text-sm font-semibold mb-3">General Ledger Report</h2>
      
      {error && (
        <div className="mb-4 p-2 bg-red-100 border-l-4 border-red-500 text-red-700">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-3 mb-3">
          <label className="font-medium w-28">Head Name</label>
          <input
            type="text"
            className="border px-2 py-1 rounded w-64"
            value={headName}
            onChange={(e) => setHeadName(e.target.value)}
          />

          {/* Action Buttons */}
          <div className="flex space-x-2 ml-auto">
            <button
              type="submit"
              disabled={isLoading}
              className={`px-4 py-1 rounded text-white ${isLoading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {isLoading ? 'Loading...' : 'View'}
            </button>
            <button
              type="button"
              onClick={printLedger}
              className="px-4 py-1 rounded bg-gray-200 hover:bg-gray-300"
            >
              Print
            </button>
            <button
              type="button"
              onClick={exportToExcel}
              className="px-4 py-1 rounded bg-green-600 text-white hover:bg-green-700"
            >
              Export to Excel
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-3">
          <label className="font-medium w-28">Member Number</label>
          <input
            type="text"
            className="border px-2 py-1 rounded w-48"
            value={memberNumber}
            onChange={(e) => setMemberNumber(e.target.value)}
          />
          <span className="text-blue-600 text-sm italic">
            (For List Press PgUp Key)
          </span>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <label className="font-medium text-red-600">From Date</label>
          <input
            type="date"
            className="border px-2 py-1 rounded"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            required
          />

          <label className="font-medium text-red-600 ml-6">To Date</label>
          <input
            type="date"
            className="border px-2 py-1 rounded"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            required
          />

          {/* Output Options */}
          <div className="flex items-center gap-4 ml-auto">
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="output"
                value="screen"
                checked={outputType === "screen"}
                onChange={() => setOutputType("screen")}
              />
              <span>Screen</span>
            </label>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="output"
                value="printer"
                checked={outputType === "printer"}
                onChange={() => setOutputType("printer")}
              />
              <span>Printer</span>
            </label>
          </div>
        </div>
      </form>

      {/* Report Content */}
      <div className="border rounded p-4 bg-gray-50 min-h-60">
        {isLoading ? (
          <div className="flex justify-center items-center h-56">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr className="bg-gray-100">
                  <th className="py-2 px-4 border text-left">Date</th>
                  <th className="py-2 px-4 border text-left">Particulars</th>
                  <th className="py-2 px-4 border text-left">Voucher No</th>
                  <th className="py-2 px-4 border text-right">Debit</th>
                  <th className="py-2 px-4 border text-right">Credit</th>
                  <th className="py-2 px-4 border text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {ledgerData.length > 0 ? (
                  ledgerData.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2 px-4 border">{new Date(entry.date).toLocaleDateString()}</td>
                      <td className="py-2 px-4 border">{entry.particulars}</td>
                      <td className="py-2 px-4 border">{entry.voucherNo}</td>
                      <td className="py-2 px-4 border text-right">{entry.debit.toFixed(2)}</td>
                      <td className="py-2 px-4 border text-right">{entry.credit.toFixed(2)}</td>
                      <td className="py-2 px-4 border text-right">{entry.balance.toFixed(2)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-4 text-center text-gray-500">
                      No data available. Click 'View' to load ledger entries.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeneralLedger;
