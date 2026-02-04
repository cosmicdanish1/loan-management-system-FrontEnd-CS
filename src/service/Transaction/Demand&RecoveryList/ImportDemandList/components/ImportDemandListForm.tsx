// components/ImportDemandListForm.tsx

import React, { useRef } from 'react';
import {
    ConfigProvider,
    Table,
    Select,
    Progress,
    Badge,
    Radio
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
    Coins,
    PiggyBank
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
            render: (status: string) => (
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
                                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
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
                                {Array.from({ length: 60 }, (_, i) => 2000 + i).map(year => (
                                    <Option key={year} value={year.toString()}>{year}</Option>
                                ))}
                            </Select>
                        </div>

                        <div className="h-4 w-px bg-slate-200" />

                        <div className="flex items-center gap-3">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Import Type:</span>
                            <Radio.Group
                                value={importConfig.importType}
                                onChange={(e) => updateConfig('importType', e.target.value)}
                                size="small"
                                className="custom-radio-group"
                            >
                                <Radio.Button value="LOAN_SHARES" className="rounded-l-lg px-3">
                                    <div className="flex items-center gap-1.5">
                                        <Coins size={12} className={importConfig.importType === 'LOAN_SHARES' ? 'text-sky-500' : 'text-slate-400'} />
                                        <span className="text-[10px] font-bold">Loan / Shares</span>
                                    </div>
                                </Radio.Button>
                                <Radio.Button value="RD_COLLECTION" className="rounded-r-lg px-3">
                                    <div className="flex items-center gap-1.5">
                                        <PiggyBank size={12} className={importConfig.importType === 'RD_COLLECTION' ? 'text-sky-500' : 'text-slate-400'} />
                                        <span className="text-[10px] font-bold">RD Collection</span>
                                    </div>
                                </Radio.Button>
                            </Radio.Group>
                        </div>

                        <div className="flex-1" />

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
                                    className="absolute inset-0 flex items-center justify-center p-4"
                                >
                                    <div
                                        className={`
                                   w-full max-w-2xl bg-white border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-12 transition-all group shadow-sm
                                   ${isUploading ? 'border-sky-400 bg-sky-50/30' : 'border-slate-200 hover:border-sky-400 hover:bg-slate-50'}
                                `}
                                    >
                                        <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx,.xls,.csv" onChange={onFileChange} />

                                        {isUploading ? (
                                            <div className="w-full max-w-xs space-y-6 text-center">
                                                <div className="relative">
                                                    <div className="w-20 h-20 bg-sky-100 rounded-3xl flex items-center justify-center mx-auto rotate-12 group-hover:rotate-0 transition-transform duration-500">
                                                        <UploadCloud size={40} className="text-sky-500" />
                                                    </div>
                                                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-sky-500 font-black text-[10px] animate-pulse">
                                                        {uploadProgress}%
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="text-sm font-black text-slate-800 uppercase tracking-tight">Validating Archive...</div>
                                                    <div className="text-[10px] font-bold text-slate-400 mt-1 truncate px-4">{importConfig.file?.name}</div>
                                                </div>
                                                <Progress
                                                    percent={uploadProgress}
                                                    size="small"
                                                    status="active"
                                                    strokeColor={{
                                                        '0%': '#0ea5e9',
                                                        '100%': '#38bdf8',
                                                    }}
                                                    showInfo={false}
                                                />
                                            </div>
                                        ) : (
                                            <div className="text-center space-y-8">
                                                <div className="relative flex justify-center">
                                                    <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center group-hover:bg-sky-50 group-hover:scale-110 transition-all duration-500 shadow-inner">
                                                        <FileSpreadsheet size={48} className="text-slate-300 group-hover:text-sky-500 transition-colors" />
                                                    </div>
                                                </div>

                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Ready for {importConfig.importType === 'LOAN_SHARES' ? 'Loan / Shares' : 'RD Collection'} Data</h3>
                                                        <p className="text-[11px] font-bold text-slate-400 max-w-xs mx-auto leading-relaxed uppercase tracking-wider">
                                                            Ensure your excel file contains the required columns for {importConfig.importType.replace('_', ' ')}
                                                        </p>
                                                    </div>

                                                    <button
                                                        onClick={triggerFileSelect}
                                                        className="px-8 py-3 bg-slate-900 hover:bg-sky-500 text-white rounded-2xl text-[11px] font-black transition-all flex items-center gap-3 mx-auto shadow-xl shadow-slate-900/10 hover:shadow-sky-500/30 group/btn uppercase tracking-widest active:scale-95"
                                                    >
                                                        <UploadCloud size={16} className="group-hover/btn:scale-125 transition-transform" />
                                                        Select Excel File
                                                    </button>
                                                </div>

                                                <div className="pt-4">
                                                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Drop Zone Protected</p>
                                                </div>
                                            </div>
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
                                            <div className={`p-1 rounded ${importConfig.importType === 'LOAN_SHARES' ? 'bg-amber-100 text-amber-600' : 'bg-sky-100 text-sky-600'}`}>
                                                {importConfig.importType === 'LOAN_SHARES' ? <Coins size={12} /> : <PiggyBank size={12} />}
                                            </div>
                                            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                                                {importConfig.importType === 'LOAN_SHARES' ? 'LOAN / SHARES' : 'RD COLLECTION'} - PREVIEW
                                            </span>
                                            <div className="h-3 w-px bg-slate-200 mx-2" />
                                            <span className="text-[9px] font-bold text-slate-400 truncate max-w-[200px]">
                                                {importConfig.file?.name}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[9px] font-bold text-slate-400 tracking-tighter uppercase">{previewData.length} Records Detected</span>
                                            {previewData.some(d => d.status === 'Error') && (
                                                <span className="bg-rose-50 text-rose-500 px-2 py-0.5 rounded text-[8px] font-black flex items-center gap-1 border border-rose-100">
                                                    <AlertCircle size={10} /> {previewData.filter(d => d.status === 'Error').length} FAILURES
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
                                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-20 p-4">
                                            <motion.div
                                                initial={{ scale: 0.5, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 text-center space-y-6 max-w-sm w-full"
                                            >
                                                <div className="relative">
                                                    <div className="w-20 h-20 bg-emerald-50 rounded-[2rem] flex items-center justify-center mx-auto text-emerald-500 border-2 border-emerald-100">
                                                        <CheckCircle2 size={40} />
                                                    </div>
                                                    <motion.div
                                                        animate={{ scale: [1, 1.2, 1], opacity: [0, 1, 0] }}
                                                        transition={{ repeat: Infinity, duration: 2 }}
                                                        className="absolute inset-0 bg-emerald-400/20 rounded-full"
                                                    />
                                                </div>
                                                <div>
                                                    <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Import Verified</h2>
                                                    <p className="text-[11px] text-slate-500 mt-2 font-bold uppercase tracking-wider leading-relaxed">
                                                        The {importConfig.importType.replace('_', ' ')} demand list has been successfully processed and committed to the core database.
                                                    </p>
                                                </div>
                                                <button onClick={handleReset} className="w-full py-3 bg-slate-900 hover:bg-sky-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-slate-900/10 hover:shadow-sky-500/30">
                                                    Initialize New Import
                                                </button>
                                            </motion.div>
                                        </div>
                                    )}

                                    {isUploading && currentStep === 1 && (
                                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-20">
                                            <div className="w-64 space-y-4 text-center p-6 bg-white rounded-3xl shadow-2xl border border-slate-100">
                                                <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Analyzing Records...</div>
                                                <Progress
                                                    percent={uploadProgress}
                                                    size="small"
                                                    strokeColor="#0ea5e9"
                                                    showInfo={false}
                                                    strokeWidth={6}
                                                    trailColor="#f1f5f9"
                                                />
                                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">Consistency Check in Progress</div>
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
                                Loader: Core Processing Unit
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-slate-400 text-[8px] font-black uppercase tracking-widest">
                            <ShieldCheck size={12} className="text-sky-500" /> Encrypted Transaction Terminal
                        </div>
                    </div>
                </div>

            </div>

            <style>{`
        .custom-select-compact .ant-select-selector {
           font-weight: 800 !important;
           color: #0f172a !important;
           font-size: 11px !important;
           text-transform: uppercase !important;
        }

        .custom-radio-group .ant-radio-button-wrapper {
            background: #f8fafc;
            border-color: #e2e8f0;
            color: #64748b;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .custom-radio-group .ant-radio-button-wrapper-checked {
            background: #fff !important;
            border-color: #0ea5e9 !important;
            color: #0ea5e9 !important;
            box-shadow: 0 4px 12px -4px rgba(14, 165, 233, 0.2);
        }

        .custom-radio-group .ant-radio-button-wrapper:hover {
            color: #0ea5e9;
        }

        .premium-monitor-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          color: #64748b !important;
          font-size: 9px !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 12px 16px !important;
        }

        .premium-monitor-table .ant-table-tbody > tr > td {
          padding: 10px 16px !important;
          border-bottom: 1px solid #f1f5f9 !important;
          font-size: 11px !important;
        }

        .premium-monitor-table .ant-table-row:hover > td {
            background: #f0f9ff !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ImportDemandListForm;
