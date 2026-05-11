// page/DemandPrintOrder.tsx

import React, { useState } from "react";
import {
  X,
  FileText,
  Edit3,
  Save,
  Plus,
  Trash2,
  Database,
  Search,
  Hash,
  ArrowRightLeft,
  Settings,
  ShieldCheck,
  Building2,
  RotateCcw
} from "lucide-react";
import { useDemandPrintOrder } from "../hook/useDemandPrintOrder";
import MDAmountDetails from "../components/MDAmountDetails";
import { ConfigProvider, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';

const DemandPrintOrder: React.FC = () => {
  const { rows, setRows, loading, saveRows } = useDemandPrintOrder();
  const [showMDAmountModal, setShowMDAmountModal] = useState(false);
  const [selectedHeadCode, setSelectedHeadCode] = useState("");
  const [editingRow, setEditingRow] = useState<number | null>(null);
  const [editedData, setEditedData] = useState<any>({});
  const [searchTerm, setSearchTerm] = useState("");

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

  const handleSave = async (index: number) => {
    const updatedRows = [...rows];
    updatedRows[index] = editedData;
    setRows(updatedRows);
    setEditingRow(null);
    setEditedData({});
    // Persist to backend
    await saveRows(updatedRows);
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

  const handleDeleteRow = async (index: number) => {
    if (window.confirm('Are you sure you want to delete this row?')) {
      const updatedRows = rows.filter((_, i) => i !== index);
      setRows(updatedRows);
      await saveRows(updatedRows);
    }
  };

  const filteredRows = (rows || []).filter(row =>
    row.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.headCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.mapColName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 10,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Ultra-Compact Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-slate-700 px-2 py-1 flex items-center justify-between z-20 shadow-lg shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
              <Settings size={12} />
            </div>
            <div>
              <h1 className="text-[10px] font-black text-white tracking-tight leading-none uppercase">Demand Print Matrix</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-300 tracking-widest uppercase leading-none">
                <Database size={7} className="text-indigo-300" /> Administrative Logic Terminal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative group overflow-hidden">
              <Search size={9} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-slate-600 transition-colors" />
              <input
                type="text"
                placeholder="Search matrix..."
                className="h-6 pl-7 pr-2 bg-slate-50 border-2 border-slate-200 rounded-lg text-[8px] font-bold text-slate-600 w-32 focus:w-40 focus:bg-white focus:border-slate-400 transition-all outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              onClick={handleAddRow}
              className="h-5 px-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-widest"
            >
              <Plus size={10} /> Add
            </button>
          </div>
        </div>

        {/* Ultra-Compact Matrix Table */}
        <div className="flex-1 overflow-auto bg-white p-1">
          <div className="max-h-[calc(100vh-120px)] overflow-auto scrollbar-thin scrollbar-thumb-slate-400 scrollbar-track-slate-100">
            <table className="w-full border-separate border-spacing-0 min-w-[900px]">
              <thead className="sticky top-0 z-10 shadow-sm">
                <tr>
                  {[
                    { label: "Head Code", icon: <Hash size={9} /> },
                    { label: "Head Type", icon: <ArrowRightLeft size={9} /> },
                    { label: "Description", icon: <FileText size={9} /> },
                    { label: "Intt Type", icon: <Hash size={9} /> },
                    { label: "Registry Column", icon: <Database size={9} /> },
                    { label: "Order", icon: <Settings size={9} /> },
                    { label: "Commands", icon: <ShieldCheck size={9} /> }
                  ].map((th, i) => (
                    <th key={i} className="bg-slate-900 px-2 py-1 text-left border-b border-white/5 first:rounded-tl-lg last:rounded-tr-lg">
                      <div className="flex items-center gap-1 text-[7px] font-black text-slate-400 uppercase tracking-widest">
                        <span className="text-indigo-400">{th.icon}</span> {th.label}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                <AnimatePresence>
                  {filteredRows.map((row, index) => (
                    <motion.tr
                      key={index}
                      initial={{ opacity: 0, scale: 0.99 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.1 }}
                      className={`group transition-all ${editingRow === index ? 'bg-slate-50' : 'hover:bg-slate-50/50'}`}
                    >
                      {editingRow === index ? (
                        // Editing Mode
                        <>
                          <td className="px-2 py-1 border-b border-slate-100">
                            <input
                              className="w-full h-6 bg-white border-2 border-slate-200 rounded-lg px-2 text-[9px] font-bold text-slate-700 focus:border-slate-400 focus:ring-2 focus:ring-slate-400 outline-none"
                              value={editedData.headCode}
                              onChange={(e) => handleInputChange("headCode", e.target.value)}
                            />
                          </td>
                          <td className="px-2 py-1 border-b border-slate-100">
                            <input
                              className="w-full h-6 bg-white border-2 border-slate-200 rounded-lg px-2 text-[9px] font-bold text-slate-700 focus:border-slate-400 focus:ring-2 focus:ring-slate-400 outline-none"
                              value={editedData.headType}
                              onChange={(e) => handleInputChange("headType", e.target.value)}
                            />
                          </td>
                          <td className="px-2 py-1 border-b border-slate-100">
                            <input
                              className="w-full h-6 bg-white border-2 border-slate-200 rounded-lg px-2 text-[9px] font-bold text-slate-700 focus:border-slate-400 focus:ring-2 focus:ring-slate-400 outline-none"
                              value={editedData.description}
                              onChange={(e) => handleInputChange("description", e.target.value)}
                            />
                          </td>
                          <td className="px-2 py-1 border-b border-slate-100">
                            <input
                              className="w-full h-6 bg-white border-2 border-slate-200 rounded-lg px-2 text-[9px] font-bold text-slate-700 focus:border-slate-400 focus:ring-2 focus:ring-slate-400 outline-none"
                              value={editedData.inttType}
                              onChange={(e) => handleInputChange("inttType", e.target.value)}
                            />
                          </td>
                          <td className="px-2 py-1 border-b border-slate-100">
                            <div className="flex gap-1 items-center">
                              <input
                                className="flex-1 h-6 bg-white border-2 border-slate-200 rounded-lg px-2 text-[9px] font-bold text-slate-700 focus:border-slate-400 focus:ring-2 focus:ring-slate-400 outline-none"
                                value={editedData.mapColName}
                                onChange={(e) => handleInputChange("mapColName", e.target.value)}
                              />
                              <button
                                onClick={(e) => handleMDClick(e, editedData.headCode)}
                                className="px-1.5 h-6 bg-slate-700 text-white rounded-lg text-[7px] font-black uppercase tracking-widest hover:bg-slate-600 transition-all"
                              >
                                MD
                              </button>
                            </div>
                          </td>
                          <td className="px-2 py-1 border-b border-slate-100">
                            <input
                              type="number"
                              className="w-14 h-6 bg-white border-2 border-slate-200 rounded-lg px-2 text-[9px] font-black text-slate-700 focus:border-slate-400 focus:ring-2 focus:ring-slate-400 outline-none"
                              value={editedData.printOrder}
                              onChange={(e) => handleInputChange("printOrder", parseInt(e.target.value))}
                            />
                          </td>
                          <td className="px-2 py-1 border-b border-slate-100">
                            <div className="flex items-center gap-1">
                              <button onClick={() => handleSave(index)} className="h-5 px-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[7px] font-black flex items-center gap-1">
                                <Save size={9} /> Save
                              </button>
                              <button onClick={handleCancel} className="h-5 w-5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg flex items-center justify-center">
                                <X size={9} />
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        // Display Mode
                        <>
                          <td className="px-2 py-1.5 border-b border-slate-50 font-mono text-[9px] font-black text-slate-800 tracking-tighter">{row.headCode}</td>
                          <td className="px-2 py-1.5 border-b border-slate-50">
                            <span className={`px-1.5 py-0.5 rounded-full text-[7px] font-black uppercase tracking-widest ${row.headType === 'MD_AMOUNT' ? 'bg-slate-100 text-slate-600 border-2 border-slate-200' : 'bg-slate-50 text-slate-400 border-2 border-slate-100'}`}>
                              {row.headType || 'Standard'}
                            </span>
                          </td>
                          <td className="px-2 py-1.5 border-b border-slate-50 text-[9px] font-bold text-slate-600">{row.description}</td>
                          <td className="px-2 py-1.5 border-b border-slate-50 text-[8px] font-black text-slate-300 uppercase">{row.inttType || '—'}</td>
                          <td className="px-2 py-1.5 border-b border-slate-50">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[8px] font-black text-slate-600 bg-slate-50 px-1.5 py-0.5 rounded-lg border-2 border-slate-200">{row.mapColName}</span>
                              <button
                                onClick={(e) => handleMDClick(e, row.headCode)}
                                className="opacity-0 group-hover:opacity-100 px-1.5 py-0.5 bg-white border-2 border-slate-200 rounded-lg text-[7px] text-slate-400 hover:text-slate-700 hover:border-slate-400 transition-all font-black uppercase tracking-widest"
                              >
                                Details
                              </button>
                            </div>
                          </td>
                          <td className="px-2 py-1.5 border-b border-slate-50 flex justify-center">
                            <div className="w-6 h-6 flex items-center justify-center bg-slate-100 text-slate-500 rounded-lg text-[9px] font-black group-hover:bg-slate-700 group-hover:text-white transition-all shadow-inner">{row.printOrder}</div>
                          </td>
                          <td className="px-2 py-1.5 border-b border-slate-50">
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleEdit(index)} className="h-5 px-2 bg-white border-2 border-slate-200 hover:border-slate-700 hover:bg-slate-700 hover:text-white text-slate-400 rounded-lg text-[7px] font-black flex items-center gap-1 transition-all">
                                <Edit3 size={9} /> Edit
                              </button>
                              <button onClick={() => handleDeleteRow(index)} className="w-5 h-5 bg-white border-2 border-slate-200 hover:border-rose-500 hover:bg-rose-500 hover:text-white text-slate-400 rounded-lg flex items-center justify-center transition-all">
                                <Trash2 size={9} />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

        {/* Ultra-Compact Footer */}
        <div className="px-2 py-1 bg-white border-t border-slate-100 flex items-center justify-between opacity-80 shrink-0">
          <div className="flex items-center gap-1.5">
            <Building2 size={9} className="text-slate-300" />
            <div className="flex items-center gap-1.5">
              <span className="text-[7px] font-black text-slate-800 uppercase tracking-tight">Trust Ledger Matrix Control</span>
              <div className="w-px h-3 bg-slate-200" />
              <span className="text-[7px] font-bold text-slate-400 uppercase tracking-wider leading-none">Authorized Session</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-slate-600">
            <ShieldCheck size={9} />
            <span className="text-[7px] font-black uppercase tracking-widest">Protocol v2.9.2</span>
          </div>
        </div>

        {/* Ultra-Compact Modal */}
        <AnimatePresence>
          {showMDAmountModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-2">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeModal}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative w-full max-w-[400px] bg-white rounded-xl shadow-2xl overflow-hidden"
              >
                <div className="bg-slate-900 px-2 py-1 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="bg-white/10 p-1 rounded-lg text-indigo-400 border border-white/10">
                      <Database size={10} />
                    </div>
                    <div>
                      <h2 className="text-[9px] font-black text-white uppercase tracking-widest leading-none">MD Registry Details</h2>
                      <span className="text-[7px] font-bold text-slate-500 uppercase tracking-wider mt-0.5 block">Link: {selectedHeadCode}</span>
                    </div>
                  </div>
                  <button onClick={closeModal} className="w-6 h-6 rounded-lg bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 text-white flex items-center justify-center transition-all border border-white/5">
                    <X size={12} />
                  </button>
                </div>
                <div className="h-[400px] overflow-hidden">
                  <MDAmountDetails />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </ConfigProvider>
  );
};

export default DemandPrintOrder;
