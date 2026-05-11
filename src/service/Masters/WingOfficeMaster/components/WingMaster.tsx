// components/WingMaster.tsx

import React from 'react';
import { Input } from 'antd';
import {
  Layers,
  Hash,
  FileText,
  Map,
  Info,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { WingMasterHookReturn } from '../interface/interface';

const WingMaster: React.FC<WingMasterHookReturn> = ({
  data,
  updateWingCode,
  updateName,
  updateState,
  fetchWing
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-1.5"
    >
      {/* Wing Identity Record - Ultra-Compact */}
      <div className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/6 bg-gradient-to-br from-slate-900 to-indigo-900 p-2 text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-5 pointer-events-none">
            <Layers size={60} strokeWidth={1} />
          </div>
          <div className="bg-indigo-500/20 p-1.5 rounded border border-indigo-400/30 text-indigo-300 relative z-10 mb-1">
            <Layers size={16} />
          </div>
          <h3 className="text-[6px] font-black uppercase tracking-wide text-slate-400 relative z-10">Wing</h3>
        </div>
        <div className="md:w-5/6 p-1.5 grid grid-cols-1 md:grid-cols-2 gap-1.5 items-end bg-white">
          <div className="space-y-0.5">
            <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Wing Code</label>
            <div className="relative group">
              <Hash size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
              <Input
                value={data.wingCode}
                onChange={(e) => updateWingCode(e.target.value)}
                onBlur={() => fetchWing(data.wingCode)}
                onPressEnter={() => fetchWing(data.wingCode)}
                placeholder="CODE-X"
                className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-mono font-black text-indigo-700 focus:bg-white focus:border-indigo-500 px-1.5"
              />
            </div>
          </div>
          <div className="space-y-0.5">
            <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Wing Name</label>
            <div className="relative group">
              <FileText size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
              <Input
                value={data.name}
                onChange={(e) => updateName(e.target.value)}
                placeholder="Enter name..."
                className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-slate-700 focus:bg-white focus:border-indigo-500 px-1.5"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Jurisdictional Logic Block - Ultra-Compact */}
      <div className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Map size={11} className="text-slate-600" />
            <h3 className="text-[7px] font-black text-slate-900 uppercase tracking-wide leading-none">Jurisdictional Status</h3>
          </div>
          <div className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[6px] font-black uppercase tracking-wide border border-indigo-100">
            Active
          </div>
        </div>

        <div className="p-1.5 flex flex-col md:flex-row gap-2 items-center">
          <div className="w-full md:w-1/3 space-y-0.5">
            <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">State Code</label>
            <Input
              value={data.state}
              onChange={(e) => updateState(e.target.value)}
              className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-center text-indigo-700 focus:bg-white focus:border-indigo-500 px-1.5"
              placeholder="1 or 0"
            />
          </div>

          <div className="flex-1 grid grid-cols-2 gap-1.5">
            <div className={`p-1.5 rounded border-2 flex items-center gap-1.5 transition-all ${data.state === '1' ? 'bg-emerald-50 border-emerald-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-40'}`}>
              <div className={`p-1 rounded ${data.state === '1' ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-white'}`}>
                <CheckCircle2 size={11} />
              </div>
              <div>
                <p className={`text-[8px] font-black uppercase tracking-wide ${data.state === '1' ? 'text-emerald-700' : 'text-slate-400'}`}>In State</p>
                <p className="text-[6px] font-black text-slate-400 uppercase">Index: 1</p>
              </div>
            </div>
            <div className={`p-1.5 rounded border-2 flex items-center gap-1.5 transition-all ${data.state === '0' ? 'bg-rose-50 border-rose-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-40'}`}>
              <div className={`p-1 rounded ${data.state === '0' ? 'bg-rose-500 text-white' : 'bg-slate-300 text-white'}`}>
                <XCircle size={11} />
              </div>
              <div>
                <p className={`text-[8px] font-black uppercase tracking-wide ${data.state === '0' ? 'text-rose-700' : 'text-slate-400'}`}>Out State</p>
                <p className="text-[6px] font-black text-slate-400 uppercase">Index: 0</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-2 py-1 border-t-2 border-slate-200 flex items-center gap-1">
          <Info size={10} className="text-slate-400" />
          <p className="text-[7px] font-black text-slate-500 uppercase tracking-wide leading-none">Binary logic (1/0) for jurisdictional territory</p>
        </div>
      </div>
    </motion.div>
  );
};

export default WingMaster;
