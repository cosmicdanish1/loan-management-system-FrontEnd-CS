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
import { API_BASE_URL, getApiBaseUrl } from '../../../../services/apiVersionConfig';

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
        const response = await fetch(`${await getApiBaseUrl()}/utilities/divisions`, {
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
      const response = await fetch(`${await getApiBaseUrl()}/admin/offices/${data.branchNo}`, {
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
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-1.5"
    >
      {/* Primary Office Attributes - Ultra-Compact */}
      <div className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1">
          <Building2 size={11} className="text-slate-600" />
          <span className="text-[7px] font-black text-slate-900 uppercase tracking-wide leading-none">Office Master</span>
        </div>

        <div className="p-1.5 space-y-1.5">
          {/* Branch No + Search */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
            <div className="space-y-0.5">
              <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Branch No</label>
              <div className="flex gap-1">
                <div className="relative flex-1 group">
                  <Hash size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                  <Input
                    value={data.branchNo}
                    onChange={(e) => updateBranchNo(e.target.value)}
                    onPressEnter={handleBranchNoSearch}
                    placeholder="New..."
                    className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-mono font-black text-indigo-700 focus:bg-white focus:border-indigo-500 px-1.5"
                  />
                </div>
                <button
                  onClick={handleBranchNoSearch}
                  className="h-6 w-6 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0"
                >
                  <Search size={11} />
                </button>
              </div>
              <p className="text-[6px] text-slate-500 ml-0.5 font-black">Blank for new</p>
            </div>
            <div className="md:col-span-2 space-y-0.5">
              <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Name</label>
              <div className="relative group">
                <Building2 size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                <Input
                  value={data.name}
                  onChange={(e) => updateName(e.target.value)}
                  placeholder="Enter office name..."
                  className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-slate-700 focus:bg-white focus:border-indigo-500 px-1.5"
                />
              </div>
            </div>
          </div>

          {/* Division/RO */}
          <div className="space-y-0.5">
            <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Division / RO</label>
            <Select
              value={data.divisionRO || undefined}
              onChange={(value) => updateDivisionRO(value)}
              placeholder="Select division..."
              className="w-full h-6 ultra-compact-master-select"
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
            <div className="space-y-0.5">
              <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5 flex items-center gap-0.5">
                <MapPin size={9} className="text-slate-600" /> Address
              </label>
              <TextArea
                value={data.address}
                onChange={(e) => updateAddress(e.target.value)}
                placeholder="Enter address..."
                rows={2}
                className="bg-slate-50 border-2 border-slate-300 rounded text-[8px] font-bold p-1 resize-none focus:bg-white focus:border-indigo-500"
              />
            </div>
            <div className="space-y-0.5">
              <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5 flex items-center gap-0.5">
                <Navigation size={9} className="text-slate-600" /> City
              </label>
              <Input
                value={data.city}
                onChange={(e) => updateCity(e.target.value)}
                placeholder="Enter city..."
                className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-slate-700 focus:bg-white focus:border-indigo-500 px-1.5"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OfficeMaster;
