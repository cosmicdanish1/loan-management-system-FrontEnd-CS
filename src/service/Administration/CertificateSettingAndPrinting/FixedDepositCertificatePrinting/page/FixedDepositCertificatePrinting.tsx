import React from "react";
import { useFixedDepositForm } from "../hook/useFixedDepositForm";

const FixedDepositCertificatePrinting: React.FC = () => {
  const { form, updateField, resetForm } = useFixedDepositForm();

  return (
    <div className="w-[500px] border rounded-lg shadow p-4 bg-white">
      <h2 className="text-lg font-bold mb-4">Fixed Deposit Certificate Printing</h2>

      <div className="grid grid-cols-2 gap-3">
        <label>Member No</label>
        <input
          type="text"
          value={form.memberNo}
          onChange={(e) => updateField("memberNo", e.target.value)}
          className="border p-1 rounded"
        />

        <label>Account Number</label>
        <select
          value={form.accountNumber}
          onChange={(e) => updateField("accountNumber", e.target.value)}
          className="border p-1 rounded"
        >
          <option value="">Select</option>
          <option value="AC001">AC001</option>
          <option value="AC002">AC002</option>
        </select>

        <label>Deposit Amount</label>
        <input
          type="number"
          value={form.depositAmount}
          onChange={(e) => updateField("depositAmount", parseFloat(e.target.value) || 0)}
          className="border p-1 rounded"
        />

        <label>Deposit Period</label>
        <input
          type="text"
          value={form.depositPeriod}
          onChange={(e) => updateField("depositPeriod", e.target.value)}
          className="border p-1 rounded"
        />

        <label>Interest Rate</label>
        <input
          type="number"
          value={form.interestRate}
          onChange={(e) => updateField("interestRate", parseFloat(e.target.value) || 0)}
          className="border p-1 rounded"
        />

        <label>Maturity Amount</label>
        <input
          type="number"
          value={form.maturityAmount}
          onChange={(e) => updateField("maturityAmount", parseFloat(e.target.value) || 0)}
          className="border p-1 rounded"
        />

        <label>Deposit Date</label>
        <input
          type="date"
          value={form.depositDate}
          onChange={(e) => updateField("depositDate", e.target.value)}
          className="border p-1 rounded"
        />

        <label>Maturity Date</label>
        <input
          type="date"
          value={form.maturityDate}
          onChange={(e) => updateField("maturityDate", e.target.value)}
          className="border p-1 rounded"
        />
      </div>

      {/* Action buttons */}
      <div className="flex justify-end gap-2 mt-4">
        <button className="px-4 py-1 bg-blue-500 text-white rounded shadow">
          Print
        </button>
        <button
          onClick={resetForm}
          className="px-4 py-1 bg-yellow-500 text-white rounded shadow"
        >
          Cancel
        </button>
        <button className="px-4 py-1 bg-red-500 text-white rounded shadow">
          Exit
        </button>
      </div>
    </div>
  );
};

export default FixedDepositCertificatePrinting;
