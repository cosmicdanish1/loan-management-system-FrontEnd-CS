import React from 'react';
import useCashBook from '../hooks/useCashBook';

const CashBookMonthly: React.FC = () => {
  const {
    state,
    totals,
    updateMonth,
    updateYear,
    handlePrint,
    handleExport,
  } = useCashBook();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-center mb-6 text-blue-800">Monthly Cash Book</h1>
        
        {/* Error message */}
        {state.error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {state.error}
          </div>
        )}
        
        {/* Header controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 bg-blue-50 p-4 rounded-lg space-y-4 md:space-y-0">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-2 md:space-y-0 md:space-x-4 w-full md:w-auto">
            <div className="flex items-center space-x-2 w-full md:w-auto">
              <span className="font-medium whitespace-nowrap">Select For the Month</span>
              <select 
                className="border rounded px-3 py-2 w-full md:w-auto"
                value={state.month}
                onChange={(e) => updateMonth(e.target.value)}
                disabled={state.isLoading}
              >
                <option value="Jan">January</option>
                <option value="Feb">February</option>
                <option value="Mar">March</option>
                <option value="Apr">April</option>
                <option value="May">May</option>
                <option value="Jun">June</option>
                <option value="Jul">July</option>
                <option value="Aug">August</option>
                <option value="Sep">September</option>
                <option value="Oct">October</option>
                <option value="Nov">November</option>
                <option value="Dec">December</option>
              </select>
              <span>-</span>
              <input 
                type="text" 
                className="border rounded w-20 px-3 py-2"
                value={state.year}
                onChange={(e) => {
                  if (/^\d{0,4}$/.test(e.target.value)) {
                    updateYear(e.target.value);
                  }
                }}
                disabled={state.isLoading}
                maxLength={4}
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
            <button 
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center"
              onClick={() => handleExport('pdf')}
              disabled={state.isLoading}
            >
              <span className="mr-2">📊</span> PDF
            </button>
            <button 
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center"
              onClick={() => handleExport('excel')}
              disabled={state.isLoading}
            >
              <span className="mr-2">📈</span> Excel
            </button>
            <button 
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center"
              onClick={handlePrint}
              disabled={state.isLoading}
            >
              <span className="mr-2">🖨️</span> Print
            </button>
          </div>
        </div>
        
        {/* Society info */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-blue-900">Espat Karmchari Co-Operative Credit Society Limited.</h2>
          <p className="text-gray-700">Avenue A, Sahakari Sadan, Sector-6, AT Post: Bhilai Nagar, Dist: DURG-490006</p>
        </div>
        
        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-gray-300 px-4 py-2 text-left font-medium">CODE</th>
                <th className="border border-gray-300 px-4 py-2 text-left font-medium">HEAD NAME</th>
                <th className="border border-gray-300 px-4 py-2 text-left font-medium">RECEIPT</th>
                <th className="border border-gray-300 px-4 py-2 text-left font-medium">PAYMENT</th>
              </tr>
            </thead>
            <tbody>
              {state.entries.map((entry, index) => (
                <tr key={`${entry.code}-${index}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="border border-gray-300 px-4 py-2">{entry.code}</td>
                  <td className="border border-gray-300 px-4 py-2">{entry.headName}</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">
                    {entry.receipt > 0 ? entry.receipt.toLocaleString() : '-'}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right">
                    {entry.payment > 0 ? entry.payment.toLocaleString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-blue-50 font-semibold">
              <tr>
                <td className="border border-gray-300 px-4 py-2 text-right" colSpan={2}>TOTAL</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{totals.receipt.toLocaleString()}</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{totals.payment.toLocaleString()}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2 text-right" colSpan={3}>BALANCE</td>
                <td className="border border-gray-300 px-4 py-2 text-right">{totals.balance.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        {/* Footer */}
        <div className="mt-8 flex flex-col md:flex-row justify-between text-sm text-gray-600 space-y-2 md:space-y-0">
          <div>Generated on: {new Date().toLocaleDateString()}</div>
          <div>Espat Karmchari Co-Operative Credit Society Limited.</div>
        </div>
      </div>
    </div>
  );
};

export default CashBookMonthly;