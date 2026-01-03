// page/WingOfficeMaster.tsx

import React, { useState } from 'react';
import { ConfigProvider } from 'antd';
import {
  Building2,
  Map,
  RotateCcw,
  Save,
  X,
  ShieldCheck,
  Layout
} from 'lucide-react';
import { motion } from 'framer-motion';
import OfficeMaster from '../components/OfficeMaster';
import WingMaster from '../components/WingMaster';
import { useOfficeMaster } from '../hook/useOfficeMaster';
import { useWingMaster } from '../hook/useWingMaster';

const WingOfficeMaster: React.FC = () => {
  const [showWingMaster, setShowWingMaster] = useState(false);
  const officeProps = useOfficeMaster();
  const wingProps = useWingMaster();

  const handleExit = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  const handleSave = () => {
    if (showWingMaster) {
      wingProps.handleOK();
    } else {
      officeProps.save();
    }
  };

  const handleReset = () => {
    if (showWingMaster) {
      wingProps.handleCancel();
    } else {
      officeProps.reset();
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 8,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

        {/* Compact Admin Header */}
        <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-600/20">
                <Building2 size={16} />
              </div>
              <div>
                <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">
                  Registry Terminal
                </h1>
                <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                  <ShieldCheck size={8} className="text-indigo-400" /> Organizational Core
                </div>
              </div>
            </div>

            {/* Premium Animated Tabs */}
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/5 ml-2">
              {[
                { id: 'office', label: 'Office Master', icon: Building2, active: !showWingMaster },
                { id: 'wing', label: 'Wing Master', icon: Layout, active: showWingMaster }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setShowWingMaster(tab.id === 'wing')}
                  className={`relative px-4 h-7 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest transition-colors duration-200 z-10 ${tab.active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <tab.icon size={12} />
                  {tab.label}
                  {tab.active && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-indigo-600 rounded-lg -z-10 shadow-lg shadow-indigo-600/20"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
              <RotateCcw size={12} /> Purge
            </button>
            <button onClick={handleSave} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
              <Save size={12} /> Commit Save
            </button>
            <div className="h-4 w-px bg-slate-700 mx-1" />
            <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
              <X size={12} /> Exit
            </button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
          <div className="max-w-4xl mx-auto">
            {showWingMaster ? (
              <WingMaster {...wingProps} />
            ) : (
              <OfficeMaster {...officeProps} />
            )}
          </div>
        </div>

        {/* System Footer Metadata */}
        <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
          <div className="flex items-center gap-3">
            <Map size={11} className="text-slate-400" />
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">
                {showWingMaster ? 'Wing Management' : 'Office Management'} System
              </span>
              <div className="w-px h-3 bg-slate-200" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none italic">
                Mode: {showWingMaster ? 'Wing' : 'Office'} Registry
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-indigo-500">
            <ShieldCheck size={12} />
            <span className="text-[8px] font-black uppercase tracking-widest">Protocol Secured</span>
          </div>
        </div>
      </div>

      <style>{`
        .ant-input, .ant-picker, .ant-select-selector, .ant-input-affix-wrapper {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector, .ant-input-affix-wrapper-focused {
          box-shadow: none !important;
        }

        .compact-master-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          height: 32px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 8px !important;
          font-weight: 700 !important;
          font-size: 11px !important;
          color: #334155 !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default WingOfficeMaster;
