// components/CastCategoryForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Table
} from 'antd';
import {
    Users,
    Hash,
    Save,
    RotateCcw,
    X,
    ShieldCheck,
    Building2,
    Edit,
    Trash2,
    ListFilter,
    Activity,
    Tag
} from 'lucide-react';
import { motion } from 'framer-motion';
import { CastCategoryHookReturn } from '../interface/CastCategoryInterfaces';

const CastCategoryForm: React.FC<CastCategoryHookReturn> = ({
    data,
    categories,
    updateCategoryCode,
    updateCategoryName,
    save,
    reset,
    deleteCategory,
    editCategory
}) => {

    const handleExit = () => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    };

    const columns = [
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Code</span>,
            dataIndex: 'categoryCode',
            key: 'categoryCode',
            width: '100px',
            render: (text: string) => <span className="text-[10px] font-mono font-black text-indigo-600 uppercase">{text}</span>
        },
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Category Designation</span>,
            dataIndex: 'categoryName',
            key: 'categoryName',
            render: (text: string) => <span className="text-[11px] font-bold text-slate-700">{text}</span>
        },
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Action</span>,
            key: 'action',
            width: '120px',
            align: 'center' as const,
            render: (_: any, record: any) => (
                <div className="flex items-center justify-center gap-2">
                    <button
                        onClick={() => editCategory(record)}
                        className="p-1.5 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                        <Edit size={14} />
                    </button>
                    <button
                        onClick={() => deleteCategory(record.categoryCode)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            ),
        },
    ];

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
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-600/20">
                            <Users size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Cast Category Master</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Administrative Logic Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={reset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={save} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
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
                    <div className="max-w-4xl mx-auto space-y-3">

                        {/* Entry Schema */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row"
                        >
                            <div className="md:w-[20%] bg-slate-900 p-6 text-white flex flex-col justify-center items-center md:items-start text-center md:text-left relative">
                                <div className="bg-indigo-500/10 p-2.5 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400">
                                    <Tag size={24} />
                                </div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Category Registry</h3>
                            </div>
                            <div className="md:w-[80%] p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-end bg-white">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Category Code</label>
                                    <div className="relative group">
                                        <Hash size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <Input
                                            value={data.categoryCode}
                                            onChange={(e) => updateCategoryCode(e.target.value)}
                                            placeholder="C-00"
                                            className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-black text-indigo-600 focus:bg-white inset-shadow-input"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Category Full Name</label>
                                    <div className="relative group">
                                        <Building2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <Input
                                            value={data.categoryName}
                                            onChange={(e) => updateCategoryName(e.target.value)}
                                            placeholder="General / OBC / SC / ST"
                                            className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* List Terminal */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-5 py-2 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <ListFilter size={14} className="text-indigo-600" />
                                    <h3 className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Active Categories Registry</h3>
                                </div>
                                <div className="flex items-center gap-1.5 text-indigo-500">
                                    <Activity size={10} />
                                    <span className="text-[8px] font-black uppercase tracking-widest">Live Record Stream</span>
                                </div>
                            </div>
                            <div className="p-1">
                                <Table
                                    columns={columns}
                                    dataSource={categories}
                                    pagination={false}
                                    size="small"
                                    className="compact-master-table"
                                    rowKey="categoryCode"
                                    scroll={{ y: 300 }}
                                    rowClassName={(record, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global System Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Administrative Master</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none italic italic">Cast Category Registry Protocol</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Protocol Secured
                    </div>
                </div>
            </div>

            <style>{`
        .compact-master-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 8px 12px !important;
          border-bottom: 2px solid #f1f5f9 !important;
          height: 32px !important;
        }

        .compact-master-table .ant-table-tbody > tr > td {
          padding: 6px 12px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus {
          box-shadow: none !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default CastCategoryForm;
