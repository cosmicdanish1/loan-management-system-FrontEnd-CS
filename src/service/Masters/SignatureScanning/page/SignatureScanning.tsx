// page/SignatureScanning.tsx

import React from 'react';
import {
  ConfigProvider,
  Input,
  Button,
  Upload,
  message
} from 'antd';
import {
  Fingerprint,
  User,
  IdCard,
  RotateCcw,
  Save,
  X,
  Upload as UploadIcon,
  Scan,
  ShieldCheck,
  Building2,
  Database,
  CheckCircle2
} from 'lucide-react';
import { useSignatureScanning } from '../hook/useSignatureScanning';

const SignatureScanning: React.FC = () => {
  const {
    data,
    updateMemberNumber,
    updateMemberName,
    clearSignature,
    saveSignature,
    uploadFile,
    searchMember
  } = useSignatureScanning();

  // handleUpload is used via beforeUpload in JSX, but we defined logic inline there. 
  // We can remove this declaration or keep empty if needed, but better to remove unused variable.

  const handleExit = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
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
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Compact Premium Header */}
        <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
              <Fingerprint size={16} />
            </div>
            <div>
              <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Signature Scanning</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                <Scan size={8} className="text-indigo-400" /> Terminal v3.2
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clearSignature}
              className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest"
            >
              <RotateCcw size={12} /> Purge
            </button>
            <button
              onClick={saveSignature}
              className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest"
            >
              <Save size={12} /> Commit
            </button>
            <div className="h-4 w-px bg-slate-700 mx-1" />
            <button
              onClick={handleExit}
              className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest"
            >
              <X size={12} /> Exit
            </button>
          </div>
        </div>

        {/* Workspace - Compact & Unified */}
        <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
          <div className="max-w-4xl mx-auto space-y-3">

            {/* Identity Strip - Simplified */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row">
              <div className="md:w-1/5 bg-slate-900 p-4 text-white flex flex-col justify-center items-center md:items-start text-center md:text-left relative">
                <div className="bg-indigo-500/10 p-2 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400">
                  <IdCard size={20} />
                </div>
                <div className="flex items-center gap-1 text-emerald-400 text-[7px] font-black uppercase tracking-widest">
                  <CheckCircle2 size={9} /> Connected
                </div>
              </div>
              <div className="md:w-4/5 p-5 grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-white">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member ID</label>
                  <div className="relative group">
                    <Database size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                    <Input
                      value={data.memberNumber}
                      onChange={(e) => updateMemberNumber(e.target.value)}
                      onPressEnter={() => searchMember(data.memberNumber)}
                      placeholder="M-00XX (Enter to Search)"
                      className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white"
                      disabled={data.loading}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Name</label>
                  <div className="relative group">
                    <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                    <Input
                      value={data.memberName}
                      onChange={(e) => updateMemberName(e.target.value)}
                      placeholder="Full Name"
                      className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Scanning Surface - Tightened */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="bg-slate-50 px-5 py-2 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Scan size={14} className="text-indigo-600" />
                  <h3 className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Scanner Buffer</h3>
                </div>
                <div className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-[8px] font-black uppercase tracking-wider border border-indigo-100">
                  Active
                </div>
              </div>

              <div className="p-4">
                <div className="relative">
                  <div className="border-2 border-dashed border-slate-200 rounded-lg bg-slate-50/30 min-h-[300px] flex flex-col items-center justify-center group hover:border-indigo-300 transition-all cursor-crosshair">

                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-14 h-14 bg-white shadow-lg rounded-2xl flex items-center justify-center text-slate-200 group-hover:text-indigo-500 transition-all">
                        <Fingerprint size={28} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Biometric Zone</p>
                        <p className="text-[8px] text-slate-400 font-medium max-w-[150px] leading-tight">Draw signature or upload file</p>
                      </div>

                      <Upload
                        name="signature"
                        listType="picture"
                        showUploadList={false}
                        beforeUpload={(file) => {
                          uploadFile(file);
                          return false; // Prevent default upload
                        }}
                        accept="image/png,image/jpeg"
                      >
                        <Button
                          icon={<UploadIcon size={12} />}
                          className="h-8 px-5 rounded-lg border-slate-200 text-slate-500 font-black text-[9px] uppercase tracking-widest hover:border-indigo-500 transition-all"
                          disabled={data.loading || !data.memberNumber}
                        >
                          {data.loading ? 'Uploading...' : 'Upload File'}
                        </Button>
                      </Upload>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 px-5 py-2 flex items-center justify-between border-t border-slate-100 opacity-60">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-indigo-500 font-black text-[8px] uppercase">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" /> Live
                  </div>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">AES-256 Sessional</span>
                </div>
                <p className="text-[8px] text-slate-300 font-black tracking-widest uppercase italic">Logic Bound</p>
              </div>
            </div>

          </div>
        </div>

        {/* Minimal Footer */}
        <div className="px-4 py-1.5 bg-white border-t border-slate-100 flex items-center justify-between opacity-50 shrink-0">
          <div className="flex items-center gap-2">
            <Building2 size={10} className="text-slate-400" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Biometric v3.2.0</span>
          </div>
          <ShieldCheck size={12} className="text-indigo-400" />
        </div>
      </div>

      <style>{`
        .ant-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus {
          box-shadow: none !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default SignatureScanning;
