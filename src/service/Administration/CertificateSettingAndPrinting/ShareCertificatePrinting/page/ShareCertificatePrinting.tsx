import React from "react";
import { useShareCertificateForm } from "../hook/useShareCertificateForm";

const ShareCertificatePrinting: React.FC = () => {
  const { form, updateField, resetForm } = useShareCertificateForm();

  return (
    <div className="w-[550px] border rounded-lg shadow p-4 bg-white">
      <h2 className="text-lg font-bold mb-4">Share Certificate Printing</h2>

      <div className="grid grid-cols-2 gap-3">
        <label>Member No</label>
        <input
          type="text"
          value={form.memberNo}
          onChange={(e) => updateField("memberNo", e.target.value)}
          className="border p-1 rounded"
        />

        <label>Transaction Date</label>
        <input
          type="date"
          value={form.transactionDate}
          onChange={(e) => updateField("transactionDate", e.target.value)}
          className="border p-1 rounded"
        />

        <label>Certificate Date</label>
        <input
          type="date"
          value={form.certificateDate}
          onChange={(e) => updateField("certificateDate", e.target.value)}
          className="border p-1 rounded"
        />

        <label>Share Amount</label>
        <input
          type="number"
          value={form.shareAmount}
          onChange={(e) => updateField("shareAmount", parseFloat(e.target.value) || 0)}
          className="border p-1 rounded"
        />

        <label>Share Value</label>
        <input
          type="number"
          value={form.shareValue}
          onChange={(e) => updateField("shareValue", parseFloat(e.target.value) || 0)}
          className="border p-1 rounded"
        />

        <label>No of Shares</label>
        <input
          type="number"
          value={form.noOfShares}
          onChange={(e) => updateField("noOfShares", parseFloat(e.target.value) || 0)}
          className="border p-1 rounded"
        />

        <label>Certificate No</label>
        <input
          type="text"
          value={form.certificateNo}
          onChange={(e) => updateField("certificateNo", e.target.value)}
          className="border p-1 rounded"
        />

        <label>Dist From No</label>
        <input
          type="text"
          value={form.distFromNo}
          onChange={(e) => updateField("distFromNo", e.target.value)}
          className="border p-1 rounded"
        />

        <label>Dist UpTo No</label>
        <input
          type="text"
          value={form.distUptoNo}
          onChange={(e) => updateField("distUptoNo", e.target.value)}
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

export default ShareCertificatePrinting;
