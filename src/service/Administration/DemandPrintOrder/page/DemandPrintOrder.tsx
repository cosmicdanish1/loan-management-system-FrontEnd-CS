import React, { useState } from "react";
import { X, FileText, Edit3, Save, Plus, Trash2 } from "lucide-react";
import { useDemandPrintOrder } from "../hook/useDemandPrintOrder";
import MDAmountDetails from "../components/MDAmountDetails";

const DemandPrintOrder: React.FC = () => {
  const { rows, setRows } = useDemandPrintOrder();
  const [showMDAmountModal, setShowMDAmountModal] = useState(false);
  const [selectedHeadCode, setSelectedHeadCode] = useState("");
  const [editingRow, setEditingRow] = useState<number | null>(null);
  const [editedData, setEditedData] = useState<any>({});

  const handleMDClick = (e: React.MouseEvent, headCode: string) => {
    e.preventDefault();
    setSelectedHeadCode(headCode);
    setShowMDAmountModal(true);
  };

  const closeModal = () => {
    setShowMDAmountModal(false);
    setSelectedHeadCode("");
  };

  const handleEdit = (index: number) => {
    setEditingRow(index);
    setEditedData({ ...rows[index] });
  };

  const handleSave = (index: number) => {
    const updatedRows = [...rows];
    updatedRows[index] = editedData;
    setRows(updatedRows);
    setEditingRow(null);
    setEditedData({});
  };

  const handleCancel = () => {
    setEditingRow(null);
    setEditedData({});
  };

  const handleInputChange = (field: string, value: string | number) => {
    setEditedData((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddRow = () => {
    const newRow = {
      headCode: "",
      headType: "",
      inttType: "",
      description: "",
      mapColName: "",
      printOrder: rows.length + 1
    };
    setRows([...rows, newRow]);
    setEditingRow(rows.length);
    setEditedData(newRow);
  };

  const handleDeleteRow = (index: number) => {
    if (window.confirm('Are you sure you want to delete this row?')) {
      const updatedRows = rows.filter((_, i) => i !== index);
      setRows(updatedRows);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Window Container - Matching screenshot layout */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar - Matching screenshot */}
          <div className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 px-4 py-3 border-b border-blue-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-white" />
              <h1 className="text-white font-semibold text-lg tracking-wide">
                Demand Print Order...
              </h1>
            </div>
            <button
              onClick={() => window.close()}
              className="text-white hover:bg-white/20 p-1.5 rounded transition-colors"
              aria-label="Close window"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Action Bar */}
          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <button
                onClick={handleAddRow}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium rounded-lg shadow-sm transition-all duration-200 text-sm"
              >
                <Plus className="w-4 h-4" />
                Add Row
              </button>
            </div>
            <div className="text-sm text-slate-600">
              Total Records: {rows.length}
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gradient-to-r from-slate-100 to-slate-200 border-b border-slate-300">
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 border-r border-slate-300 min-w-[100px]">
                    Head Code
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 border-r border-slate-300 min-w-[100px]">
                    Head Type
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 border-r border-slate-300 min-w-[100px]">
                    Intt Type
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 border-r border-slate-300 min-w-[200px]">
                    Description
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 border-r border-slate-300 min-w-[150px]">
                    Map Col Name
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 border-r border-slate-300 min-w-[100px]">
                    PrintOrder
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700 min-w-[120px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr 
                    key={idx} 
                    className="border-b border-slate-200 hover:bg-blue-50 transition-colors duration-150"
                  >
                    <td className="px-4 py-3 border-r border-slate-200">
                      {editingRow === idx ? (
                        <input
                          type="text"
                          value={editedData.headCode || ''}
                          onChange={(e) => handleInputChange('headCode', e.target.value)}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="font-mono text-slate-800">{row.headCode}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 border-r border-slate-200">
                      {editingRow === idx ? (
                        <input
                          type="text"
                          value={editedData.headType || ''}
                          onChange={(e) => handleInputChange('headType', e.target.value)}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="font-medium text-slate-700">{row.headType}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 border-r border-slate-200">
                      {editingRow === idx ? (
                        <input
                          type="text"
                          value={editedData.inttType || ''}
                          onChange={(e) => handleInputChange('inttType', e.target.value)}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="text-slate-600">{row.inttType}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 border-r border-slate-200">
                      {editingRow === idx ? (
                        <input
                          type="text"
                          value={editedData.description || ''}
                          onChange={(e) => handleInputChange('description', e.target.value)}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="text-slate-700">{row.description}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 border-r border-slate-200">
                      {editingRow === idx ? (
                        <input
                          type="text"
                          value={editedData.mapColName || ''}
                          onChange={(e) => handleInputChange('mapColName', e.target.value)}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      ) : (
                        row.mapColName === 'MD_Amount' ? (
                          <button
                            onClick={(e) => handleMDClick(e, row.headCode)}
                            className="text-blue-600 hover:text-blue-800 hover:underline focus:outline-none font-medium"
                            title="Click to view MD Amount details"
                          >
                            {row.mapColName}
                          </button>
                        ) : (
                          <span className="font-mono text-slate-600">{row.mapColName}</span>
                        )
                      )}
                    </td>
                    <td className="px-4 py-3 border-r border-slate-200">
                      {editingRow === idx ? (
                        <input
                          type="number"
                          value={editedData.printOrder || ''}
                          onChange={(e) => handleInputChange('printOrder', parseInt(e.target.value) || 0)}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="font-semibold text-slate-800 text-center block">{row.printOrder}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {editingRow === idx ? (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleSave(idx)}
                            className="p-1.5 bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                            title="Save changes"
                          >
                            <Save className="w-3 h-3" />
                          </button>
                          <button
                            onClick={handleCancel}
                            className="p-1.5 bg-gray-500 hover:bg-gray-600 text-white rounded transition-colors"
                            title="Cancel editing"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(idx)}
                            className="p-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                            title="Edit row"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteRow(idx)}
                            className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                            title="Delete row"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {rows.length === 0 && (
            <div className="text-center py-12 bg-slate-50">
              <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 mb-4">No demand print order records found</p>
              <button
                onClick={handleAddRow}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Add First Record
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200">
            <div className="flex justify-between items-center text-sm text-slate-600">
              <span>Configure the print order for demand generation</span>
              <span>Last updated: {new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* MD Amount Modal */}
        {showMDAmountModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-3 flex justify-between items-center">
                <h3 className="text-white font-semibold text-lg">
                  MD Amount Details - {selectedHeadCode}
                </h3>
                <button
                  onClick={closeModal}
                  className="text-white hover:bg-white/20 p-1.5 rounded transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto max-h-[calc(80vh-60px)]">
                <MDAmountDetails />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DemandPrintOrder;
