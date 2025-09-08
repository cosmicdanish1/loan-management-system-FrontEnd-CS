import React from 'react';
import { useCashBook } from '../hooks/useCashBook';
import { CashBookProps } from '../interfaces';

// ✅ Component
const CashBook: React.FC<CashBookProps> = () => {
  const { finYear, setFinYear, date, setDate, outputType, setOutputType } = useCashBook();

  return (
    <div className="w-full max-w-5xl border rounded p-4 shadow-md bg-white">
      <h2 className="text-sm font-semibold mb-2">CASHBOOK</h2>

      {/* Top Controls */}
      <div className="flex items-center gap-3 mb-3">
        <label className="font-medium">Fin. Year</label>
        <input
          type="text"
          value={finYear}
          onChange={(e) => setFinYear(e.target.value)}
          className="border px-2 py-1 rounded w-32"
        />

        <label className="ml-6 font-medium">Date</label>
        <input
          type="date"
          className="border px-2 py-1 rounded"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <button className="ml-6 border px-4 py-1 rounded bg-gray-100 hover:bg-gray-200">
          Crystal Report
        </button>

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
            <span className="font-medium">Screen</span>
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name="output"
              value="printer"
              checked={outputType === "printer"}
              onChange={() => setOutputType("printer")}
            />
            <span className="font-medium">Printer</span>
          </label>
        </div>
      </div>

      {/* Header Info */}
      <div className="text-center text-sm mb-3">
        <p className="font-semibold text-blue-900">
          Espat Karmchari Co-Operative Credit Society Limited.
        </p>
        <p>
          Avenue A, Sahakari Sadan, Sector-6, AT Post: Bhilai Nagar, Dist: DURG-490006
        </p>
      </div>

      {/* Table */}
      <div className="border">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100 text-center">
              <th className="border px-2 py-1">CODE</th>
              <th className="border px-2 py-1">HEAD NAME</th>
              <th className="border px-2 py-1" colSpan={2}>
                RECEIPT
              </th>
              <th className="border px-2 py-1" colSpan={2}>
                PAYMENT
              </th>
            </tr>
            <tr className="bg-gray-100 text-center">
              <th className="border px-2 py-1"></th>
              <th className="border px-2 py-1"></th>
              <th className="border px-2 py-1">CASH</th>
              <th className="border px-2 py-1">TRANSFER</th>
              <th className="border px-2 py-1">CASH</th>
              <th className="border px-2 py-1">TRANSFER</th>
            </tr>
          </thead>
          <tbody>
            {/* Empty row as placeholder */}
            <tr>
              <td className="border px-2 py-6 text-center" colSpan={6}></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CashBook;
