import React, { useState } from "react";
import { usePassbookParameters } from "../hook/usePassbookParameters";

const PassbookParameters: React.FC = () => {
  const { parameters, updateParameters } = usePassbookParameters();
  const [activeTab, setActiveTab] = useState("Bank Pass Book Settings");

  const renderBankSettings = () => (
    <div className="space-y-4">
      <label className="block">
        Format Name
        <input
          type="text"
          className="border w-full p-2 rounded"
          value={parameters.bankPassbookSettings.formatName}
          onChange={(e) =>
            updateParameters("bankPassbookSettings", {
              ...parameters.bankPassbookSettings,
              formatName: e.target.value,
            })
          }
        />
      </label>
      <label className="block">
        Account Type
        <select
          className="border w-full p-2 rounded"
          value={parameters.bankPassbookSettings.accountType}
          onChange={(e) =>
            updateParameters("bankPassbookSettings", {
              ...parameters.bankPassbookSettings,
              accountType: e.target.value,
            })
          }
        >
          <option>Saving Bank - SE</option>
          <option>Current Account</option>
        </select>
      </label>
    </div>
  );

  const renderPageSettings = () => (
    <div className="grid grid-cols-2 gap-4">
      {["Bank Format", "Total Pages", "Lines Per Page", "Line Start Number", "Increment Level"].map((field) => (
        <label key={field} className="block">
          {field}
          <input
            type="text"
            className="border w-full p-2 rounded"
          />
        </label>
      ))}
    </div>
  );

  const renderDetailPage = () => (
    <div>
      <label className="block mb-2">Bank Format</label>
      <input type="text" className="border w-full p-2 rounded mb-4" />
      <table className="w-full border">
        <thead>
          <tr>
            <th className="border p-2">Name</th>
            <th className="border p-2">Row</th>
            <th className="border p-2">Col</th>
            <th className="border p-2">Visible</th>
          </tr>
        </thead>
        <tbody>
          {parameters.detailPageSetting.fields.map((f, i) => (
            <tr key={i}>
              <td className="border p-2">{f.name}</td>
              <td className="border p-2">{f.row}</td>
              <td className="border p-2">{f.col}</td>
              <td className="border p-2">
                <input type="checkbox" checked={f.visible} readOnly />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderFirstPage = () => (
    <div>
      <label className="block mb-2">Format For Bank</label>
      <input type="text" className="border w-full p-2 rounded mb-4" />
      <table className="w-full border">
        <thead>
          <tr>
            <th className="border p-2">Name</th>
            <th className="border p-2">Row</th>
            <th className="border p-2">Col</th>
            <th className="border p-2">Name Flag</th>
            <th className="border p-2">Visible</th>
          </tr>
        </thead>
        <tbody>
          {parameters.firstPageSetting.fields.map((f, i) => (
            <tr key={i}>
              <td className="border p-2">{f.name}</td>
              <td className="border p-2">{f.row}</td>
              <td className="border p-2">{f.col}</td>
              <td className="border p-2">
                <input type="checkbox" checked={f.displayNameFlag} readOnly />
              </td>
              <td className="border p-2">
                <input type="checkbox" checked={f.visibleFlag} readOnly />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "Bank Pass Book Settings":
        return renderBankSettings();
      case "Page Setting":
        return renderPageSettings();
      case "Pass Book Detail Page":
        return renderDetailPage();
      case "First Page Settings":
        return renderFirstPage();
      default:
        return null;
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex space-x-2">
        {["Bank Pass Book Settings", "Page Setting", "Pass Book Detail Page", "First Page Settings"].map((tab) => (
          <button
            key={tab}
            className={`px-4 py-2 rounded ${
              activeTab === tab ? "bg-blue-500 text-white" : "bg-gray-200"
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div>{renderContent()}</div>
      <div className="flex justify-end space-x-2 mt-4">
        <button className="px-4 py-2 bg-blue-500 text-white rounded">Find</button>
        <button className="px-4 py-2 bg-green-500 text-white rounded">Save</button>
        <button className="px-4 py-2 bg-yellow-500 text-white rounded">Cancel</button>
        <button className="px-4 py-2 bg-red-500 text-white rounded">Exit</button>
      </div>
    </div>
  );
};

export default PassbookParameters;
