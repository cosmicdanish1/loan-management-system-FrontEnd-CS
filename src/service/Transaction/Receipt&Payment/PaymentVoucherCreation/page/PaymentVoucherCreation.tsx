import React, { useState } from "react";

const PaymentVoucherCreation = () => {
  const [voucherNo, setVoucherNo] = useState("");
  const [transDate, setTransDate] = useState("2025-08-23");
  const [paymentType, setPaymentType] = useState("payment");
  const [memberNo, setMemberNo] = useState("");
  const [officeNo, setOfficeNo] = useState("");
  const [rows, setRows] = useState([]);
  const [narration, setNarration] = useState("");

  const totalAmount = rows.reduce((acc, row) => acc + Number(row.amount || 0), 0);

  const addRow = () => {
    setRows([...rows, { code: "", name: "", amount: "", rdNo: "" }]);
  };

  const updateRow = (index, field, value) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  return (
    <div className="w-full h-screen flex justify-center items-center bg-gray-100">
      <div className="w-[900px] bg-white border rounded shadow-md p-6">
        <h2 className="text-lg font-semibold text-blue-800 mb-4">
          Voucher Creation
        </h2>

        {/* Voucher No & Trans Date */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">Voucher No.</label>
            <select
              value={voucherNo}
              onChange={(e) => setVoucherNo(e.target.value)}
              className="border px-2 py-1 rounded w-40"
            >
              <option value="">-- Select --</option>
              <option value="V001">V001</option>
              <option value="V002">V002</option>
            </select>
          </div>
          <div className="text-sm">
            <span className="font-medium">Trans Date :</span>{" "}
            <span className="text-blue-600">
              {new Date(transDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Payment Type */}
        <div className="flex space-x-6 border p-3 rounded mb-4">
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              value="payment"
              checked={paymentType === "payment"}
              onChange={(e) => setPaymentType(e.target.value)}
            />
            <span className="font-medium">Payment</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              value="general"
              checked={paymentType === "general"}
              onChange={(e) => setPaymentType(e.target.value)}
            />
            <span className="font-medium">General Payment</span>
          </label>
        </div>

        {/* Member and Office */}
        <div className="grid grid-cols-2 gap-6 mb-4">
          <div>
            <label className="block text-sm font-medium text-red-600">
              Member No.
            </label>
            <input
              type="text"
              value={memberNo}
              onChange={(e) => setMemberNo(e.target.value)}
              className="w-full border px-2 py-1 rounded"
            />
            <small className="text-xs text-gray-500">
              (For List Press PgUp Key)
            </small>
          </div>
          <div>
            <label className="block text-sm font-medium">Office No</label>
            <input
              type="text"
              value={officeNo}
              onChange={(e) => setOfficeNo(e.target.value)}
              className="w-full border px-2 py-1 rounded"
            />
          </div>
        </div>

        {/* Table */}
        <div className="border rounded overflow-x-auto mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1 text-left">Code</th>
                <th className="border px-2 py-1 text-left">Name</th>
                <th className="border px-2 py-1 text-left">Amount</th>
                <th className="border px-2 py-1 text-left">RD Sr.No</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  <td className="border px-2 py-1">
                    <input
                      type="text"
                      value={row.code}
                      onChange={(e) => updateRow(index, "code", e.target.value)}
                      className="w-full border rounded px-1 py-0.5"
                    />
                  </td>
                  <td className="border px-2 py-1">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateRow(index, "name", e.target.value)}
                      className="w-full border rounded px-1 py-0.5"
                    />
                  </td>
                  <td className="border px-2 py-1">
                    <input
                      type="number"
                      value={row.amount}
                      onChange={(e) =>
                        updateRow(index, "amount", e.target.value)
                      }
                      className="w-full border rounded px-1 py-0.5"
                    />
                  </td>
                  <td className="border px-2 py-1">
                    <input
                      type="text"
                      value={row.rdNo}
                      onChange={(e) => updateRow(index, "rdNo", e.target.value)}
                      className="w-full border rounded px-1 py-0.5"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            onClick={addRow}
            className="mt-2 px-3 py-1 border rounded bg-gray-200 hover:bg-gray-300"
          >
            + Add Row
          </button>
        </div>

        {/* Total Amount */}
        <div className="flex justify-end mb-4">
          <span className="font-medium text-sm mr-2">Total Amount</span>
          <span className="text-blue-600 font-bold">
            {totalAmount.toFixed(2)}
          </span>
        </div>

        {/* Narration */}
        <div className="mb-4">
          <label className="block text-sm font-medium">Narration</label>
          <textarea
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            className="w-full border px-2 py-1 rounded"
            rows={3}
          />
        </div>
      </div>
    </div>
  );
};

export default PaymentVoucherCreation;
