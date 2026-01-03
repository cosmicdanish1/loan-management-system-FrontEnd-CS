// components/ImportDemandListForm.tsx

import React, { useRef } from 'react';
import {
    ConfigProvider,
    Table,
    Select,
    Progress,
    Badge
} from 'antd';
import {
    UploadCloud,
    FileSpreadsheet,
    CheckCircle2,
    AlertCircle,
    X,
    RotateCcw,
    Play,
    ShieldCheck,
    Building2,
    FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImportDemandListHookReturn } from '../interface/ImportDemandListInterfaces';

const { Option } = Select;

const ImportDemandListForm: React.FC<ImportDemandListHookReturn> = ({
    importConfig,
    previewData,
    isUploading,
    uploadProgress,
    currentStep,
    updateConfig,
    handleFileSelect,
    handleProcess,
    handleReset,
    handleExit,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
        }
    };

    const columns = [
        {
            title: 'Member ID',
            dataIndex: 'memberId',
            width: '15%',
            render: (text: string) => <span className="font-mono font-bold text-slate-600">{text}</span>
        },
        {
            title: 'Name',
            dataIndex: 'memberName',
            width: '25%',
            render: (text: string) => <span className="font-bold text-slate-700">{text}</span>
        },
        {
            title: 'Department',
            dataIndex: 'department',
            width: '20%'
        },
        {
            title: 'Demand Amt',
            dataIndex: 'demandAmount',
            align: 'right' as const,
            width: '15%',
            render: (val: number) => <span className="font-black text-rose-600 font-mono">₹{val.toFixed(2)}</span>
        },
        {
            title: 'Validation',
            dataIndex: 'status',
            align: 'center' as const,
            width: '15%',
            render: (status: string, record: any) => (
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wider flex items-center justify-center gap-1 ${status === 'Valid'
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        : 'bg-rose-50 text-rose-600 border-rose-100'
                    }`}>
                    {status === 'Valid' ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                    {status}
                </span>
            )
        },
        { title: 'Remarks', dataIndex: 'remarks', width: '10%', className: 'text-[10px] text-slate-400' },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#0ea5e9', // Sky primary
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-sky-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-sky-500 p-1.5 rounded-lg text-white shadow-lg shadow-sky-500/20">
                            <UploadCloud size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Demand Import Console</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-sky-400" /> Mass Data Processing
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {currentStep > 0 && (
                            <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                                <RotateCcw size={12} /> Reset
                            </button>
                        )}
                        {currentStep === 1 && (
                            <button onClick={handleProcess} className="h-7 px-4 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-sky-500/20 animate-pulse">
                                <Play size={12} /> Process Import
                            </button>
                        )}
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50 flex flex-col gap-3">

                    {/* Top Bar: Configuration */}
                    <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 flex items-center gap-4 shrink-0 shadow-sm">
                        <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Target Period:</span>
                            <Select
                                value={importConfig.monthStr}
                                onChange={(v) => updateConfig('monthStr', v)}
                                className="w-32 custom-select-compact"
                                size="small"
                                bordered={false}
                            >
                                {['January', 'February', 'March', 'April', 'May', 'June', 'July'].map(m => (
                                    <Option key={m} value={m}>{m}</Option>
                                ))}
                            </Select>
                            <Select
                                value={importConfig.yearStr}
                                onChange={(v) => updateConfig('yearStr', v)}
                                className="w-24 custom-select-compact"
                                size="small"
                                bordered={false}
                            >
                                <Option value="2025">2025</Option>
                                <Option value="2026">2026</Option>
                            </Select>
                        </div>

                        <div className="h-4 w-px bg-slate-200" />

                        <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Format:</span>
                            <Badge color="green" text={<span className="text-[10px] font-bold text-slate-600">.XLSX</span>} />
                            <Badge color="blue" text={<span className="text-[10px] font-bold text-slate-600">.CSV</span>} />
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1 relative overflow-hidden flex flex-col">
                        <AnimatePresence mode="wait">
                            {currentStep === 0 && (
                                <motion.div
                                    key="upload"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 1.05 }}
                                    className="absolute inset-0 flex items-center justify-center"
                                >
                                    <div
                                        onClick={triggerFileSelect}
                                        className={`
                                   w-full max-w-lg h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all group
                                   ${isUploading ? 'border-sky-400 bg-sky-50' : 'border-slate-300 hover:border-sky-400 hover:bg-slate-50'}
                                `}
                                    >
                                        <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx,.csv" onChange={onFileChange} />

                                        {isUploading ? (
                                            <div className="w-full max-w-xs space-y-4 text-center">
                                                <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto animate-bounce">
                                                    <UploadCloud size={32} className="text-sky-500" />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-700">Uploading Demand List...</div>
                                                    <div className="text-xs text-slate-400 mt-1">{importConfig.file?.name}</div>
                                                </div>
                                                <Progress percent={uploadProgress} size="small" status="active" strokeColor="#0ea5e9" />
                                            </div>
                                        ) : (
                                            <>
                                                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center group-hover:bg-sky-100 transition-colors mb-4">
                                                    <FileSpreadsheet size={32} className="text-slate-400 group-hover:text-sky-500 transition-colors" />
                                                </div>
                                                <div className="text-center space-y-1">
                                                    <h3 className="text-sm font-black text-slate-700 uppercase tracking-wide">Drop Demand File Here</h3>
                                                    <p className="text-[10px] font-bold text-slate-400">or click to browse local directory</p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {(currentStep === 1 || currentStep === 2) && (
                                <motion.div
                                    key="preview"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="h-full flex flex-col bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                                >
                                    <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex items-center justify-between shrink-0">
                                        <div className="flex items-center gap-2">
                                            <FileText size={14} className="text-slate-500" />
                                            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                                                Data Preview: {importConfig.file?.name}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[9px] font-bold text-slate-400">{previewData.length} ROWS EXTRACTED</span>
                                            {previewData.some(d => d.status === 'Error') && (
                                                <span className="text-[9px] font-bold text-rose-500 flex items-center gap-1">
                                                    <AlertCircle size={10} /> {previewData.filter(d => d.status === 'Error').length} ERRORS
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex-1 overflow-auto">
                                        <Table
                                            columns={columns}
                                            dataSource={previewData}
                                            pagination={false}
                                            size="small"
                                            className="premium-monitor-table"
                                            sticky
                                        />
                                    </div>

                                    {currentStep === 2 && (
                                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-20">
                                            <motion.div
                                                initial={{ scale: 0.5, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                className="bg-white p-8 rounded-2xl shadow-2xl border border-slate-100 text-center space-y-4 max-w-sm w-full"
                                            >
                                                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                                                    <CheckCircle2 size={40} />
                                                </div>
                                                <div>
                                                    <h2 className="text-xl font-black text-slate-800 tracking-tight">Import Successful</h2>
                                                    <p className="text-xs text-slate-400 mt-1 font-medium">Demand list has been processed and posted to the ledger.</p>
                                                </div>
                                                <button onClick={handleReset} className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all">
                                                    Start New Import
                                                </button>
                                            </motion.div>
                                        </div>
                                    )}

                                    {isUploading && currentStep === 1 && (
                                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-20">
                                            <div className="w-64 space-y-2 text-center">
                                                <div className="text-xs font-bold text-slate-700">Processing Records...</div>
                                                <Progress percent={uploadProgress} size="small" strokeColor="#0ea5e9" showInfo={false} />
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Data Wing</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                System: BULK LOADER
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-sky-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Secure Tunnel
                    </div>
                </div>

            </div>

            <style>{`
        .custom-select-compact .ant-select-selector {
           font-weight: 700 !important;
           color: #334155 !important;
           font-size: 11px !important;
        }

        .premium-monitor-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          color: #64748b !important;
          font-size: 8px !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 8px 12px !important;
        }

        .premium-monitor-table .ant-table-tbody > tr > td {
          padding: 6px 12px !important;
          border-bottom: 1px solid #f8fafc !important;
          font-size: 10px !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ImportDemandListForm;
