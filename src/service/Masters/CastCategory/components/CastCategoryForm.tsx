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
            title: <span className="uppercase tracking-wider text-[7px] text-slate-600 font-black">Code</span>,
            dataIndex: 'categoryCode',
            key: 'categoryCode',
            width: '90px',
            render: (text: string) => <span className="text-[9px] font-mono font-black text-slate-900 uppercase">{text}</span>
        },
        {
            title: <span className="uppercase tracking-wider text-[7px] text-slate-600 font-black">Category Designation</span>,
            dataIndex: 'categoryName',
            key: 'categoryName',
            render: (text: string) => <span className="text-[9px] font-black text-slate-900">{text}</span>
        },
        {
            title: <span className="uppercase tracking-wider text-[7px] text-slate-600 font-black text-center block">Action</span>,
            key: 'action',
            width: '100px',
            align: 'center' as const,
            render: (_: any, record: any) => (
                <div className="flex items-center justify-center gap-1.5">
                    <button
                        onClick={() => editCategory(record)}
                        className="p-1 text-slate-600 hover:bg-slate-100 rounded transition-colors"
                    >
                        <Edit size={11} />
                    </button>
                    <button
                        onClick={() => deleteCategory(record.categoryCode)}
                        className="p-1 text-slate-600 hover:bg-slate-100 rounded transition-colors"
                    >
                        <Trash2 size={11} />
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
                    borderRadius: 6,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Ultra-Compact Header */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-1.5">
                        <div className="bg-indigo-600 p-1 rounded text-white shadow-lg shadow-indigo-600/20">
                            <Users size={12} />
                        </div>
                        <div>
                            <h1 className="text-[9px] font-black text-white tracking-tight leading-none uppercase">Cast Category Master</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-slate-400 uppercase tracking-wider leading-none">
                                <ShieldCheck size={7} className="text-indigo-400" /> Administrative Logic Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button onClick={reset} className="h-5 px-2 bg-white/5 hover:bg-white/10 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider">
                            <RotateCcw size={10} /> Reset
                        </button>
                        <button onClick={save} className="h-5 px-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider shadow-lg shadow-indigo-600/20">
                            <Save size={10} /> Save
                        </button>
                        <div className="h-3 w-px bg-slate-700 mx-0.5" />
                        <button onClick={handleExit} className="h-5 px-2 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Ultra-Compact Workspace */}
                <div className="flex-1 overflow-auto p-1.5 bg-slate-50/50">
                    <div className="max-w-4xl mx-auto space-y-1.5">

                        {/* Ultra-Compact Entry Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border-2 border-slate-200 rounded-lg shadow-sm overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1.5">
                                <Tag size={11} className="text-slate-600" />
                                <h3 className="text-[7px] font-black text-slate-700 uppercase tracking-wider">Category Registry</h3>
                            </div>
                            <div className="p-1.5 grid grid-cols-1 md:grid-cols-2 gap-1.5 bg-white">
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wider ml-0.5">Category Code</label>
                                    <div className="relative group">
                                        <Hash size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                                        <Input
                                            value={data.categoryCode}
                                            onChange={(e) => updateCategoryCode(e.target.value)}
                                            placeholder="C-00"
                                            className="h-6 pl-7 bg-white border-2 border-slate-300 rounded text-[9px] font-mono font-black text-slate-900 focus:bg-white focus:border-slate-400"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wider ml-0.5">Category Full Name</label>
                                    <div className="relative group">
                                        <Building2 size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                                        <Input
                                            value={data.categoryName}
                                            onChange={(e) => updateCategoryName(e.target.value)}
                                            placeholder="General / OBC / SC / ST"
                                            className="h-6 pl-7 bg-white border-2 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-slate-400"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Ultra-Compact List with Scroll */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white border-2 border-slate-200 rounded-lg shadow-sm overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <ListFilter size={11} className="text-slate-600" />
                                    <h3 className="text-[7px] font-black text-slate-700 uppercase tracking-wider">Active Categories Registry</h3>
                                </div>
                                <div className="flex items-center gap-1 text-slate-600">
                                    <Activity size={8} />
                                    <span className="text-[6px] font-black uppercase tracking-wider">Live Stream</span>
                                </div>
                            </div>
                            <div className="p-0.5 max-h-[420px] overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-400 scrollbar-track-slate-100">
                                <Table
                                    columns={columns}
                                    dataSource={categories}
                                    pagination={false}
                                    size="small"
                                    className="ultra-compact-table"
                                    rowKey="categoryCode"
                                    rowClassName={(record, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Ultra-Compact Footer */}
                <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-2">
                        <Building2 size={9} className="text-slate-400" />
                        <div className="flex items-center gap-2">
                            <span className="text-[8px] font-black text-slate-800 uppercase tracking-tight leading-none">Administrative Master</span>
                            <div className="w-px h-2.5 bg-slate-200" />
                            <span className="text-[6px] font-black text-slate-400 uppercase tracking-wider leading-none italic">Cast Category Registry Protocol</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-slate-600 text-[6px] font-black uppercase tracking-wider">
                        <ShieldCheck size={9} /> Protocol Secured
                    </div>
                </div>
            </div>

            <style>{`
        .ultra-compact-table .ant-table-thead > tr > th {
          background: linear-gradient(to right, #f8fafc, #f1f5f9) !important;
          padding: 4px 8px !important;
          border-bottom: 2px solid #e2e8f0 !important;
          height: 22px !important;
        }

        .ultra-compact-table .ant-table-tbody > tr > td {
          padding: 3px 8px !important;
          border-bottom: 1px solid #f1f5f9 !important;
          height: 26px !important;
        }

        .ultra-compact-table .ant-table-tbody > tr:hover > td {
          background: #f8fafc !important;
        }
        
        .ant-input:focus {
          box-shadow: none !important;
          outline: none !important;
        }

        .ant-input::placeholder {
          color: #cbd5e1 !important;
          font-size: 8px !important;
        }

        /* Custom Scrollbar */
        .scrollbar-thin::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }

        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 4px;
        }

        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #818cf8;
          border-radius: 4px;
        }

        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #6366f1;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default CastCategoryForm;
