import React from 'react';
import { useCashBook } from '../hooks/useCashBook';
import { CashBookProps } from '../interfaces';

// ✅ Component
const CashBookReceiptwiseRough: React.FC<CashBookProps> = () => {
  const { date, setDate, outputType, setOutputType } = useCashBook();

  return (
    <div className="w-full max-w-3xl border rounded p-4 shadow-md bg-white">
      <h2 className="text-sm font-semibold mb-4">
        Cash-Book (Transaction)
      </h2>

      {/* Date Section */}
      <div className="flex items-center gap-3 mb-4">
        <label className="text-red-600 font-medium">Date</label>
        <input
          type="date"
          className="border px-2 py-1 rounded"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {/* Output Selection */}
      <div className="flex items-center gap-6 mb-4">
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
        <span className="ml-auto text-red-600 font-medium">
          Total Pages *
        </span>
      </div>

      {/* Empty Report Area */}
      <div className="border h-56 mb-4 bg-gray-50 overflow-auto"></div>

      {/* Bottom Controls */}
      <div className="flex justify-between items-center">
        <div className="w-8 h-4 bg-gray-200 rounded"></div>
        <button className="border px-4 py-1 rounded bg-gray-100 hover:bg-gray-200">
          Crystal Report
        </button>
      </div>
    </div>
  );
};

export default CashBookReceiptwiseRough;
