import React, { useState } from "react";
import { useDemandPrintOrder } from "../hook/useDemandPrintOrder";
import MDAmountDetails from "../components/MDAmountDetails";

const DemandPrintOrder: React.FC = () => {
  const { rows } = useDemandPrintOrder();
  const [showMDAmountModal, setShowMDAmountModal] = useState(false);
  const [selectedHeadCode, setSelectedHeadCode] = useState("");

  const handleMDClick = (e: React.MouseEvent, headCode: string) => {
    e.preventDefault();
    setSelectedHeadCode(headCode);
    setShowMDAmountModal(true);
  };

  const closeModal = () => {
    setShowMDAmountModal(false);
    setSelectedHeadCode("");
  };

  return (
    <div className="p-4">
      <h2 className="font-bold text-lg mb-3">Demand Print Order...</h2>
      <table className="border border-gray-400 w-full text-sm">
        <thead>
          <tr className="bg-gray-200">
            <th className="border px-2 py-1">Head Code</th>
            <th className="border px-2 py-1">Head Type</th>
            <th className="border px-2 py-1">Intt Type</th>
            <th className="border px-2 py-1">Description</th>
            <th className="border px-2 py-1">Map Col Name</th>
            <th className="border px-2 py-1">PrintOrder</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx} className="hover:bg-blue-100">
              <td className="border px-2 py-1">{row.headCode}</td>
              <td className="border px-2 py-1">{row.headType}</td>
              <td className="border px-2 py-1">{row.inttType}</td>
              <td className="border px-2 py-1">{row.description}</td>
              <td className="border px-2 py-1">
                {row.mapColName === 'MD_Amount' ? (
                  <button
                    onClick={(e) => handleMDClick(e, row.headCode)}
                    className="text-blue-600 hover:text-blue-800 hover:underline focus:outline-none"
                    title="Click to view MD Amount details"
                  >
                    {row.mapColName}
                  </button>
                ) : (
                  row.mapColName
                )}
              </td>
              <td className="border px-2 py-1 text-right">{row.printOrder}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* MD Amount Modal */}
      {showMDAmountModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">MD Amount Details - {selectedHeadCode}</h3>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700 text-xl"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <MDAmountDetails />
          </div>
        </div>
      )}
    </div>
  );
};

export default DemandPrintOrder;
