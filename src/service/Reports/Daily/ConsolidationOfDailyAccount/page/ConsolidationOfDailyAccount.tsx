import React from "react";
import { useConsolidation } from "../hooks/useConsolidation";
import { ConsolidationProps } from "../interfaces/index";

// ✅ Component
const ConsolidationOfDailyAccount: React.FC<ConsolidationProps> = () => {
  const { date, setDate, outputType, setOutputType } = useConsolidation();

  return (
    <div className="w-full max-w-4xl border rounded p-4 shadow-md bg-white">
      <h2 className="text-sm font-semibold mb-3">
        Consolidation Of Daily Accounts
      </h2>

      {/* Top Controls */}
      <div className="flex items-center gap-4 mb-4">
        <label className="font-medium text-red-600">Date</label>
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

      {/* Table */}
      <div className="border">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="border px-2 py-1 text-red-600">Code</th>
              <th className="border px-2 py-1 text-red-600">Name</th>
              <th className="border px-2 py-1 text-red-600">Amount</th>
            </tr>
          </thead>
          <tbody>
            {/* Empty row as placeholder */}
            <tr>
              <td className="border px-2 py-6"></td>
              <td className="border px-2 py-6"></td>
              <td className="border px-2 py-6"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ConsolidationOfDailyAccount;
