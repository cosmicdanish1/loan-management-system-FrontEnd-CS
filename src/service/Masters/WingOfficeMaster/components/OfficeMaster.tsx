// components/OfficeMaster.tsx

import React, { useState, useEffect } from 'react';
import { Input, Select } from 'antd';
import {
  Hash,
  Building2,
  Layers,
  MapPin,
  Navigation,
  Search
} from 'lucide-react';
import { motion } from 'framer-motion';
import { OfficeMasterHookReturn } from '../interface/interface';
import { API_BASE_URL } from '../../../../services/apiVersionConfig';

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
  const [divisions, setDivisions] = useState<any[]>([]);

  // Load divisions from division_master
  useEffect(() => {
    const loadDivisions = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch(`${API_BASE_URL}/utilities/divisions`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (response.ok) {
          const result = await response.json();
          const data = result.data || [];
          const divs = Array.isArray(data) ? data : (data.data || []);
          if (divs.length > 0) {
            setDivisions(divs);
            return;
          }
        }
      } catch { /* silent */ }

      // Fallback to known data from our DB
      setDivisions([
        { divno: 3, name: 'DALLI RAJHRA', wingno: '50' },
        { divno: 13, name: 'NANDINI', wingno: '1' },
        { divno: 61, name: 'BHILAI', wingno: '1' },
        { divno: 90, name: 'MECON', wingno: '1' },
        { divno: 94, name: 'POWER HOUSE', wingno: '1' },
        { divno: 99, name: 'RISALI', wingno: '1' },
      ]);
    };
    loadDivisions();
  }, []);

  // Load office details when Branch No is entered and user presses Enter
  const handleBranchNoSearch = async () => {
    if (!data.branchNo) return;
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE_URL}/admin/offices/${data.branchNo}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.ok) {
        const result = await response.json();
        // Handle double-wrapped response from TransformInterceptor
        const d = result.data?.data || result.data || result;
        updateName(d.officeName || d.office_name || '');
        updateDivisionRO(d.division || '');
        updateAddress(d.address || '');
        updateCity(d.city || '');
      }
      // No message needed — fields will populate visually
    } catch {
      // silent
    }
  };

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
          <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest leading-none">Office Master</span>
        </div>

        <div className="p-4 space-y-4">
          {/* Branch No + Search */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Branch No</label>
              <div className="flex gap-1.5">
                <div className="relative flex-1 group">
                  <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                  <Input
                    value={data.branchNo}
                    onChange={(e) => updateBranchNo(e.target.value)}
                    onPressEnter={handleBranchNoSearch}
                    placeholder="Leave blank for new"
                    className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white"
                  />
                </div>
                <button
                  onClick={handleBranchNoSearch}
                  className="h-8 w-8 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0"
                >
                  <Search size={13} />
                </button>
              </div>
              <p className="text-[8px] text-slate-400 ml-1">Leave blank for new branch</p>
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Name</label>
              <div className="relative group">
                <Building2 size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                <Input
                  value={data.name}
                  onChange={(e) => updateName(e.target.value)}
                  placeholder="Enter office name..."
                  className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Division/RO */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Division / RO</label>
            <Select
              value={data.divisionRO || undefined}
              onChange={(value) => updateDivisionRO(value)}
              placeholder="Select division..."
              className="w-full h-8 compact-master-select"
              showSearch
              filterOption={(input, option) =>
                String(option?.children || '').toLowerCase().includes(input.toLowerCase())
              }
            >
              {divisions.map((div) => (
                <Option key={div.divno} value={String(div.divno)}>
                  {div.name}
                </Option>
              ))}
            </Select>
          </div>

          {/* Address + City */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <MapPin size={10} className="text-indigo-500" /> Address
              </label>
              <TextArea
                value={data.address}
                onChange={(e) => updateAddress(e.target.value)}
                placeholder="Enter address..."
                rows={3}
                className="bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold p-2 resize-none focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <Navigation size={10} className="text-indigo-500" /> City
              </label>
              <Input
                value={data.city}
                onChange={(e) => updateCity(e.target.value)}
                placeholder="Enter city..."
                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OfficeMaster;
