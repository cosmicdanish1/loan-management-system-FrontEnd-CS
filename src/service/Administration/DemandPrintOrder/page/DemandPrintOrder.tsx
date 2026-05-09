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

        {/* Action Header */}
        <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between z-20 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-600/20">
              <Settings size={20} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">Demand Print Matrix</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[9px] font-bold text-slate-400 tracking-widest uppercase leading-none">
                <Database size={12} className="text-indigo-500" /> Administrative Logic Terminal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group overflow-hidden">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
              <input
                type="text"
                placeholder="Search matrix registry..."
                className="h-10 pl-10 pr-4 bg-slate-50 border-slate-200 border rounded-xl text-xs font-bold text-slate-600 w-56 focus:w-72 focus:bg-white focus:border-indigo-500 transition-all outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              onClick={handleAddRow}
              className="h-10 pl-4 pr-5 bg-slate-900 border-2 border-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-black transition-all flex items-center gap-2.5 transform active:scale-95 shadow-lg shadow-slate-200 uppercase tracking-widest"
            >
              <Plus size={16} /> Add Pattern
            </button>
          </div>
        </div>

        {/* Matrix Table */}
        <div className="flex-1 overflow-auto bg-white p-2">
          <table className="w-full border-separate border-spacing-0 min-w-[1100px]">
            <thead className="sticky top-0 z-10 shadow-sm">
              <tr>
                {[
                  { label: "Head Code", icon: <Hash size={12} /> },
                  { label: "Head Type", icon: <ArrowRightLeft size={12} /> },
                  { label: "Description", icon: <FileText size={12} /> },
                  { label: "Intt Type", icon: <Hash size={12} /> },
                  { label: "Registry Column", icon: <Database size={12} /> },
                  { label: "Order", icon: <Settings size={12} /> },
                  { label: "Commands", icon: <ShieldCheck size={12} /> }
                ].map((th, i) => (
                  <th key={i} className="bg-slate-900 px-4 py-3 text-left border-b border-white/5 first:rounded-tl-2xl last:rounded-tr-2xl">
                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <span className="text-indigo-500">{th.icon}</span> {th.label}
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
                    className={`group transition-all ${editingRow === index ? 'bg-indigo-50/50' : 'hover:bg-slate-50/80'}`}
                  >
                    {editingRow === index ? (
                      // Editing Mode
                      <>
                        <td className="px-4 py-2 border-b border-slate-100">
                          <input
                            className="w-full h-9 bg-white border border-indigo-200 rounded-lg px-3 text-xs font-bold text-slate-700 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 outline-none"
                            value={editedData.headCode}
                            onChange={(e) => handleInputChange("headCode", e.target.value)}
                          />
                        </td>
                        <td className="px-4 py-2 border-b border-slate-100">
                          <input
                            className="w-full h-9 bg-white border border-indigo-200 rounded-lg px-3 text-xs font-bold text-slate-700 outline-none"
                            value={editedData.headType}
                            onChange={(e) => handleInputChange("headType", e.target.value)}
                          />
                        </td>
                        <td className="px-4 py-2 border-b border-slate-100">
                          <input
                            className="w-full h-9 bg-white border border-indigo-200 rounded-lg px-3 text-xs font-bold text-slate-700 outline-none"
                            value={editedData.description}
                            onChange={(e) => handleInputChange("description", e.target.value)}
                          />
                        </td>
                        <td className="px-4 py-2 border-b border-slate-100">
                          <input
                            className="w-full h-9 bg-white border border-indigo-200 rounded-lg px-3 text-xs font-bold text-slate-700 outline-none"
                            value={editedData.inttType}
                            onChange={(e) => handleInputChange("inttType", e.target.value)}
                          />
                        </td>
                        <td className="px-4 py-2 border-b border-slate-100">
                          <div className="flex gap-2 items-center">
                            <input
                              className="flex-1 h-9 bg-white border border-indigo-200 rounded-lg px-3 text-xs font-bold text-slate-700 outline-none"
                              value={editedData.mapColName}
                              onChange={(e) => handleInputChange("mapColName", e.target.value)}
                            />
                            <button
                              onClick={(e) => handleMDClick(e, editedData.headCode)}
                              className="p-1 px-3 h-9 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 transition-all"
                            >
                              MD
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-2 border-b border-slate-100">
                          <input
                            type="number"
                            className="w-20 h-9 bg-white border border-indigo-200 rounded-lg px-3 text-xs font-black text-indigo-600 outline-none"
                            value={editedData.printOrder}
                            onChange={(e) => handleInputChange("printOrder", parseInt(e.target.value))}
                          />
                        </td>
                        <td className="px-4 py-2 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <button onClick={() => handleSave(index)} className="h-9 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-black flex items-center gap-2 shadow-lg shadow-emerald-600/20">
                              <Save size={14} /> Commit
                            </button>
                            <button onClick={handleCancel} className="h-9 w-9 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg flex items-center justify-center">
                              <X size={14} />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      // Display Mode
                      <>
                        <td className="px-4 py-3 border-b border-slate-50 font-mono text-[11px] font-black text-slate-800 tracking-tighter">{row.headCode}</td>
                        <td className="px-4 py-3 border-b border-slate-50">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${row.headType === 'MD_AMOUNT' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}>
                            {row.headType || 'Standard'}
                          </span>
                        </td>
                        <td className="px-4 py-3 border-b border-slate-50 text-[12px] font-bold text-slate-600">{row.description}</td>
                        <td className="px-4 py-3 border-b border-slate-50 text-[10px] font-black text-slate-300 uppercase">{row.inttType || '—'}</td>
                        <td className="px-4 py-3 border-b border-slate-50">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">{row.mapColName}</span>
                            <button
                              onClick={(e) => handleMDClick(e, row.headCode)}
                              className="opacity-0 group-hover:opacity-100 px-2 py-0.5 bg-white border border-slate-200 rounded-lg text-[9px] text-slate-400 hover:text-indigo-600 hover:border-indigo-500 transition-all font-black uppercase tracking-widest"
                            >
                              Details
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 border-b border-slate-50 flex justify-center">
                          <div className="w-8 h-8 flex items-center justify-center bg-slate-100 text-slate-500 rounded-xl text-[11px] font-black group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">{row.printOrder}</div>
                        </td>
                        <td className="px-4 py-3 border-b border-slate-50">
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEdit(index)} className="h-8 px-3.5 bg-white border border-slate-200 hover:border-slate-800 hover:bg-slate-800 hover:text-white text-slate-400 rounded-xl text-[10px] font-black flex items-center gap-2 transition-all">
                              <Edit3 size={14} /> Edit
                            </button>
                            <button onClick={() => handleDeleteRow(index)} className="w-8 h-8 bg-white border border-slate-200 hover:border-rose-500 hover:bg-rose-500 hover:text-white text-slate-400 rounded-xl flex items-center justify-center transition-all">
                              <Trash2 size={14} />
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

        {/* Footer Meta */}
        <div className="px-6 py-3 bg-white border-t border-slate-100 flex items-center justify-between opacity-80 shrink-0">
          <div className="flex items-center gap-4">
            <Building2 size={14} className="text-slate-300" />
            <div className="flex items-center gap-4">
              <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight">Trust Ledger Matrix Control</span>
              <div className="w-px h-4 bg-slate-200" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none text-indigo-500">Authorized Session</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-indigo-600">
            <ShieldCheck size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Protocol v2.9.2_SECURED</span>
          </div>
        </div>

        {/* Modal Ecosystem */}
        <AnimatePresence>
          {showMDAmountModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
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
                className="relative w-full max-w-[450px] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
              >
                <div className="bg-slate-900 px-8 py-5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-indigo-500/10 p-2.5 rounded-2xl text-indigo-400 border border-indigo-500/20">
                      <Database size={20} />
                    </div>
                    <div>
                      <h2 className="text-sm font-black text-white uppercase tracking-widest leading-none">MD Registry Details</h2>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-2 block">Link Code: {selectedHeadCode}</span>
                    </div>
                  </div>
                  <button onClick={closeModal} className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 text-white flex items-center justify-center transition-all border border-white/5">
                    <X size={20} />
                  </button>
                </div>
                <div className="h-[450px] overflow-hidden">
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
