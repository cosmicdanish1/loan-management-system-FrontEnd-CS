import React, { useState } from "react";

interface ColumnItem {
  name: string;
}

const MDAmountDetails: React.FC = () => {
  const [columns] = useState<ColumnItem[]>([
    { name: "ALN_amount" },
    { name: "ALN_interest" },
    { name: "balance_for_month" },
    { name: "BankCharge" },
    { name: "CDBALANCE" },
    { name: "EDL_amount" },
    { name: "EDL_installment_amount" },
    { name: "EDL_interest" },
    { name: "ELN_amount" },
    { name: "ELN_installment_amount" },
    { name: "ELN_interest" },
    { name: "MBNO" },
    { name: "MD1BALANCE" },
    { name: "MD2_AMOUNT" },
    { name: "MD2BALANCE" },
    { name: "MD3_AMOUNT" },
    { name: "MD3BALANCE" },
    { name: "MD4_AMOUNT" },
  ]);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  return (
    <div className="p-4 w-80 border border-gray-400 shadow bg-white">
      <h2 className="font-bold mb-2">List Of Columns</h2>
      <div className="border border-gray-400 max-h-80 overflow-y-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="text-left px-2 py-1 border-b">name</th>
            </tr>
          </thead>
          <tbody>
            {columns.map((col, index) => (
              <tr
                key={index}
                className={`cursor-pointer ${
                  selectedIndex === index ? "bg-blue-600 text-white" : ""
                }`}
                onClick={() => setSelectedIndex(index)}
              >
                <td className="px-2 py-1 border-b">{col.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MDAmountDetails;
