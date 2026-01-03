// components/OfficeMaster.tsx

import React from 'react';
import { Input, Select, Alert } from 'antd';
import {
  Hash,
  Building2,
  Layers,
  MapPin,
  Navigation,
  Info
} from 'lucide-react';
import { motion } from 'framer-motion';
import { OfficeMasterHookReturn } from '../interface/interface';

const { Option } = Select;
const { TextArea } = Input;

const OfficeMaster: React.FC<OfficeMasterHookReturn> = ({
  data,
  updateBranchNo,
  updateName,
  updateDivisionRO,
  updateAddress,
  updateCity
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      {/* Primary Office Attributes */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
          <Building2 size={12} className="text-indigo-600" />
          <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest leading-none">Office Schema</span>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Branch Number</label>
              <div className="relative group">
                <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                <Input
                  value={data.branchNo}
                  onChange={(e) => updateBranchNo(e.target.value)}
                  placeholder="AUTO-GEN"
                  className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white"
                />
              </div>
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Official Office Name</label>
              <div className="relative group">
                <Building2 size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                <Input
                  value={data.name}
                  onChange={(e) => updateName(e.target.value)}
                  placeholder="Enter branch name..."
                  className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Division / Regional Authority</label>
            <div className="relative group">
              <Layers size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors z-10" />
              <Select
                value={data.divisionRO}
                onChange={(value) => updateDivisionRO(value)}
                placeholder="Select authority level..."
                className="w-full h-8 compact-master-select pl-8"
              >
                <Option value="Division 1">Division 1</Option>
                <Option value="Division 2">Division 2</Option>
                <Option value="Regional Office 1">Regional Office 1</Option>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Geolocation Registry */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="p-4 border-b md:border-b-0 md:border-r border-slate-100 space-y-1">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
            <MapPin size={12} className="text-indigo-600" /> Physical Address
          </label>
          <TextArea
            value={data.address}
            onChange={(e) => updateAddress(e.target.value)}
            placeholder="Full street address..."
            rows={3}
            className="bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold p-2 resize-none focus:bg-white"
          />
        </div>
        <div className="p-4 space-y-3 flex flex-col justify-center">
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">City / Municipality</label>
            <div className="relative group">
              <Navigation size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
              <Input
                value={data.city}
                onChange={(e) => updateCity(e.target.value)}
                placeholder="Search city..."
                className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white"
              />
            </div>
          </div>

          <div className="bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100 flex items-center gap-2.5">
            <Info size={14} className="text-indigo-500 shrink-0" />
            <p className="text-[8px] font-bold text-indigo-600 leading-tight">For new branches, leave Branch No blank. The system will auto-allocate a unique identifier upon commit.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OfficeMaster;
