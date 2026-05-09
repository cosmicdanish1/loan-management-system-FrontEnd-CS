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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      {/* Wing Identity Record */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/4 bg-slate-900 p-6 text-white flex flex-col justify-center items-center md:items-start text-center md:text-left relative">
          <div className="bg-indigo-500/10 p-2.5 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400">
            <Layers size={24} />
          </div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Wing Registry</h3>
        </div>
        <div className="md:w-3/4 p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-end bg-white">
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Unique Wing Code</label>
            <div className="relative group">
              <Hash size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
              <Input
                value={data.wingCode}
                onChange={(e) => updateWingCode(e.target.value)}
                onBlur={() => fetchWing(data.wingCode)}
                onPressEnter={() => fetchWing(data.wingCode)}
                placeholder="CODE-X"
                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Functional Wing Name</label>
            <div className="relative group">
              <FileText size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
              <Input
                value={data.name}
                onChange={(e) => updateName(e.target.value)}
                placeholder="Enter descriptive name..."
                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Jurisdictional Logic Block */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-5 py-2 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Map size={14} className="text-indigo-600" />
            <h3 className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Jurisdictional Status</h3>
          </div>
          <div className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-[8px] font-black uppercase tracking-wider border border-indigo-100">
            Validation Active
          </div>
        </div>

        <div className="p-6 flex flex-col md:flex-row gap-8 items-center">
          <div className="w-full md:w-1/3 space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Compliance State Code</label>
            <Input
              value={data.state}
              onChange={(e) => updateState(e.target.value)}
              className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-black text-center text-indigo-600 focus:bg-white"
              placeholder="1 or 0"
            />
          </div>

          <div className="flex-1 grid grid-cols-2 gap-3">
            <div className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${data.state === '1' ? 'bg-emerald-50 border-emerald-100 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-40'}`}>
              <div className={`p-1.5 rounded-lg ${data.state === '1' ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-white'}`}>
                <CheckCircle2 size={14} />
              </div>
              <div>
                <p className={`text-[10px] font-black uppercase tracking-widest ${data.state === '1' ? 'text-emerald-700' : 'text-slate-400'}`}>In State</p>
                <p className="text-[7px] font-bold text-slate-400 uppercase">Logic Index: 1</p>
              </div>
            </div>
            <div className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${data.state === '0' ? 'bg-rose-50 border-rose-100 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-40'}`}>
              <div className={`p-1.5 rounded-lg ${data.state === '0' ? 'bg-rose-500 text-white' : 'bg-slate-300 text-white'}`}>
                <XCircle size={14} />
              </div>
              <div>
                <p className={`text-[10px] font-black uppercase tracking-widest ${data.state === '0' ? 'text-rose-700' : 'text-slate-400'}`}>Out State</p>
                <p className="text-[7px] font-bold text-slate-400 uppercase">Logic Index: 0</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-6 py-2 border-t border-slate-100 flex items-center gap-2">
          <Info size={12} className="text-slate-400" />
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Note: Use binary logic (1/0) to define jurisdictional territory for financial reporting.</p>
        </div>
      </div>
    </motion.div>
  );
};

export default WingMaster;
