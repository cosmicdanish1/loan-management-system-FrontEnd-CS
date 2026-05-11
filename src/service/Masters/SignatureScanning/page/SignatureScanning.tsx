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

        {/* Ultra-Compact Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg border-b-2 border-indigo-600">
          <div className="flex items-center gap-1.5">
            <div className="bg-indigo-600 p-1 rounded border border-indigo-400">
              <Fingerprint size={12} className="text-white" />
            </div>
            <div>
              <h1 className="text-[9px] font-black text-white tracking-wide leading-none uppercase">Signature Scanning</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-indigo-300 uppercase tracking-wider leading-none">
                <Scan size={7} className="text-indigo-400" /> Terminal v3.2
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={clearSignature}
              className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-white/20"
            >
              <RotateCcw size={10} /> Purge
            </button>
            <button
              onClick={saveSignature}
              className="h-5 px-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-indigo-400"
            >
              <Save size={10} /> Commit
            </button>
            <div className="h-3 w-px bg-slate-700" />
            <button
              onClick={handleExit}
              className="h-5 px-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-rose-500/30"
            >
              <X size={10} /> Exit
            </button>
          </div>
        </div>

        {/* Workspace - Ultra-Compact */}
        <div className="flex-1 overflow-auto p-1.5 bg-slate-50">
          <div className="max-w-4xl mx-auto space-y-1.5">

            {/* Identity Strip - Compact */}
            <div className="bg-white border-2 border-slate-300 rounded shadow-sm overflow-hidden flex flex-col md:flex-row">
              <div className="md:w-1/6 bg-gradient-to-br from-slate-900 to-indigo-900 p-2 text-white flex flex-col justify-center items-center text-center relative">
                <div className="bg-indigo-500/20 p-1.5 rounded border border-indigo-400/30 text-indigo-300 mb-1">
                  <IdCard size={16} />
                </div>
                <div className="flex items-center gap-0.5 text-emerald-400 text-[6px] font-black uppercase tracking-wide">
                  <CheckCircle2 size={7} /> Live
                </div>
              </div>
              <div className="md:w-5/6 p-2 grid grid-cols-1 md:grid-cols-2 gap-2 items-center bg-white">
                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Member ID</label>
                  <div className="relative group">
                    <Database size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <Input
                      value={data.memberNumber}
                      onChange={(e) => updateMemberNumber(e.target.value)}
                      onPressEnter={() => searchMember(data.memberNumber)}
                      placeholder="M-00XX (Enter)"
                      className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-mono font-black text-indigo-700 focus:bg-white focus:border-indigo-500 px-2"
                      disabled={data.loading}
                    />
                  </div>
                </div>
                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Member Name</label>
                  <div className="relative group">
                    <User size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <Input
                      value={data.memberName}
                      onChange={(e) => updateMemberName(e.target.value)}
                      placeholder="Full Name"
                      className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-indigo-500 px-2"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Scanning Surface - Ultra-Compact */}
            <div className="bg-white border-2 border-indigo-400 rounded shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-50 to-violet-50 px-2 py-1 border-b-2 border-indigo-300 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Scan size={12} className="text-indigo-700" />
                  <h3 className="text-[7px] font-black text-indigo-900 uppercase tracking-wide">Scanner Buffer</h3>
                </div>
                <div className="px-1.5 py-0.5 bg-indigo-600 text-white rounded text-[6px] font-black uppercase tracking-wide border border-indigo-500">
                  Active
                </div>
              </div>

              <div className="p-2">
                <div className="relative">
                  <div className="border-2 border-dashed border-indigo-300 rounded bg-gradient-to-br from-slate-50 to-indigo-50/30 min-h-[220px] flex flex-col items-center justify-center group hover:border-indigo-500 hover:bg-indigo-50/50 transition-all cursor-crosshair">

                    <div className="flex flex-col items-center text-center space-y-2">
                      <div className="w-12 h-12 bg-white shadow-lg rounded-xl flex items-center justify-center text-indigo-300 group-hover:text-indigo-600 transition-all border-2 border-indigo-200 group-hover:border-indigo-400">
                        <Fingerprint size={24} />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[8px] font-black text-indigo-900 uppercase tracking-wide">Biometric Zone</p>
                        <p className="text-[7px] text-slate-500 font-bold max-w-[140px] leading-tight">Draw signature or upload file</p>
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
                          icon={<UploadIcon size={10} />}
                          className="h-6 px-3 rounded border-2 border-indigo-300 text-indigo-700 font-black text-[7px] uppercase tracking-wide hover:border-indigo-600 hover:bg-indigo-50 transition-all"
                          disabled={data.loading || !data.memberNumber}
                        >
                          {data.loading ? 'Uploading...' : 'Upload File'}
                        </Button>
                      </Upload>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-slate-50 to-indigo-50 px-2 py-1 flex items-center justify-between border-t-2 border-indigo-200">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-indigo-600 font-black text-[6px] uppercase tracking-wide">
                    <div className="w-1 h-1 rounded-full bg-indigo-600 animate-pulse" /> Live
                  </div>
                  <span className="text-[6px] font-black text-slate-500 uppercase tracking-wide">AES-256</span>
                </div>
                <p className="text-[6px] text-indigo-400 font-black tracking-wide uppercase">Secure</p>
              </div>
            </div>

          </div>
        </div>

        {/* Compact Footer */}
        <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1">
            <Building2 size={8} className="text-slate-400" />
            <span className="text-[7px] font-black text-slate-500 uppercase tracking-wide">Biometric v3.2.0</span>
          </div>
          <ShieldCheck size={10} className="text-indigo-500" />
        </div>
      </div>

      <style>{`
        /* Compact Input Styles */
        .ant-input {
          box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important;
          font-weight: 900 !important;
        }
        
        .ant-input:focus {
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ant-input::placeholder {
          font-weight: 700 !important;
          font-size: 8px !important;
        }
        
        /* Compact Button */
        .ant-btn {
          font-weight: 900 !important;
        }
        
        /* Upload Button Compact */
        .ant-upload-wrapper .ant-btn {
          height: 24px !important;
          padding: 0 12px !important;
          font-size: 7px !important;
        }
        
        /* Animate Pulse */
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default SignatureScanning;
