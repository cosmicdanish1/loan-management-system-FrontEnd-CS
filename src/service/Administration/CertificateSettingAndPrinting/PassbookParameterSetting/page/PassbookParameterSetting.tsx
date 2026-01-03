// page/PassbookParameterSetting.tsx

import React, { useState } from 'react';
import {
  ConfigProvider,
  Input,
  Select,
  Table,
  Checkbox
} from 'antd';
import {
  Book,
  Building2,
  FileText,
  Save,
  Search,
  X,
  ShieldCheck,
  Database,
  Layout,
  Layers,
  CheckCircle2,
  Hash,
  ChevronRight,
  Fingerprint,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const { Option } = Select;

interface BankPassbookSettings {
  formatName: string;
  accountType: string;
}

interface PageSettings {
  bankFormat: string;
  totalPages: string;
  linesPerPage: string;
  lineStartNumber: string;
  incrementLevel: string;
}

interface DetailField {
  name: string;
  row: number;
  col: number;
  visible: boolean;
}

interface FirstPageField {
  name: string;
  row: number;
  col: number;
  displayNameFlag: boolean;
  visibleFlag: boolean;
}

interface PassbookParameters {
  bankPassbookSettings: BankPassbookSettings;
  pageSettings: PageSettings;
  detailPageSetting: {
    bankFormat: string;
    fields: DetailField[];
  };
  firstPageSetting: {
    formatForBank: string;
    fields: FirstPageField[];
  };
}

const PassbookParameterSetting: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'bank' | 'page' | 'detail' | 'first'>('bank');
  const [parameters, setParameters] = useState<PassbookParameters>({
    bankPassbookSettings: {
      formatName: '',
      accountType: 'Saving Bank - SE'
    },
    pageSettings: {
      bankFormat: '',
      totalPages: '',
      linesPerPage: '',
      lineStartNumber: '',
      incrementLevel: ''
    },
    detailPageSetting: {
      bankFormat: '',
      fields: [
        { name: 'Date', row: 1, col: 1, visible: true },
        { name: 'Particulars', row: 1, col: 2, visible: true },
        { name: 'Withdrawal', row: 1, col: 3, visible: true },
        { name: 'Deposit', row: 1, col: 4, visible: true },
        { name: 'Balance', row: 1, col: 5, visible: true },
        { name: 'Initial', row: 1, col: 6, visible: false }
      ]
    },
    firstPageSetting: {
      formatForBank: '',
      fields: [
        { name: 'Member Name', row: 1, col: 1, displayNameFlag: true, visibleFlag: true },
        { name: 'Account Number', row: 2, col: 1, displayNameFlag: true, visibleFlag: true },
        { name: 'Address', row: 3, col: 1, displayNameFlag: true, visibleFlag: true },
        { name: 'Phone', row: 4, col: 1, displayNameFlag: false, visibleFlag: true },
        { name: 'Opening Date', row: 5, col: 1, displayNameFlag: true, visibleFlag: true }
      ]
    }
  });

  const updateBankSettings = (field: keyof BankPassbookSettings, value: string) => {
    setParameters(prev => ({
      ...prev,
      bankPassbookSettings: { ...prev.bankPassbookSettings, [field]: value }
    }));
  };

  const updatePageSettings = (field: keyof PageSettings, value: string) => {
    setParameters(prev => ({
      ...prev,
      pageSettings: { ...prev.pageSettings, [field]: value }
    }));
  };

  const handleSave = () => console.log('Saving passbook parameters:', parameters);
  const handleFind = () => console.log('Finding passbook parameters');
  const handleExit = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  const detailColumns = [
    { title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Parameter Name</span>, dataIndex: 'name', key: 'name' },
    { title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Row</span>, dataIndex: 'row', key: 'row', align: 'center' as const },
    { title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Col</span>, dataIndex: 'col', key: 'col', align: 'center' as const },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Vis</span>,
      dataIndex: 'visible',
      key: 'visible',
      align: 'center' as const,
      render: (visible: boolean) => <Checkbox checked={visible} disabled className="transform scale-[0.9]" />
    },
  ];

  const firstPageColumns = [
    { title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Field Registry</span>, dataIndex: 'name', key: 'name' },
    { title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">R</span>, dataIndex: 'row', key: 'row', align: 'center' as const },
    { title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">C</span>, dataIndex: 'col', key: 'col', align: 'center' as const },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Lbl</span>,
      dataIndex: 'displayNameFlag',
      key: 'displayNameFlag',
      align: 'center' as const,
      render: (flag: boolean) => <Checkbox checked={flag} disabled className="transform scale-[0.9]" />
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Act</span>,
      dataIndex: 'visibleFlag',
      key: 'visibleFlag',
      align: 'center' as const,
      render: (flag: boolean) => <Checkbox checked={flag} disabled className="transform scale-[0.9]" />
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 10,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Balanced Premium Header */}
        <div className="bg-slate-900 px-4 py-3 flex items-center justify-between z-10 shrink-0 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <Book size={18} />
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-tight leading-none uppercase">Passbook Configurator</h1>
              <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={10} className="text-indigo-400" /> Admin Ledger Terminal v2.9
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button onClick={handleFind} className="h-9 px-4 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest border border-white/5">
              <Search size={14} /> Find
            </button>
            <button onClick={handleSave} className="h-9 px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest">
              <Save size={14} /> Save
            </button>
            <div className="h-4 w-px bg-slate-700 mx-1" />
            <button onClick={handleExit} className="h-9 px-4 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest border border-rose-500/10">
              <X size={14} /> Exit
            </button>
          </div>
        </div>

        {/* Tab Selection Navigation */}
        <div className="bg-white border-b border-slate-200 px-4 flex gap-1 shrink-0 overflow-x-auto no-scrollbar shadow-sm">
          {[
            { id: 'bank', label: 'Identity', icon: <Building2 size={14} /> },
            { id: 'page', label: 'Layout', icon: <Layers size={14} /> },
            { id: 'detail', label: 'Transactions', icon: <Layout size={14} /> },
            { id: 'first', label: 'Manifest', icon: <FileText size={14} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-3 text-[10px] font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === tab.id ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
                }`}
            >
              <div className="flex items-center gap-2">
                {tab.icon} {tab.label}
              </div>
              {activeTab === tab.id && (
                <motion.div layoutId="activeTabPassBalanced" className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        {/* Workspace - Animated Content Switch */}
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              className="h-full overflow-auto p-5 bg-slate-50/50"
            >
              <div className="max-w-4xl mx-auto">

                {/* Bank Settings Section */}
                {activeTab === 'bank' && (
                  <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[300px]">
                    <div className="md:w-1/4 bg-slate-900 p-8 flex flex-col justify-between text-white relative">
                      <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                        <Fingerprint size={150} strokeWidth={1} />
                      </div>
                      <div className="relative z-10">
                        <div className="bg-indigo-600/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/30 text-indigo-400">
                          <Building2 size={24} />
                        </div>
                        <h2 className="text-xl font-black tracking-tight uppercase leading-tight mb-2">Core Identity</h2>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Primary document tokens.</p>
                      </div>
                      <div className="relative z-10 pt-4 border-t border-white/5 flex items-center gap-2 text-emerald-400">
                        <CheckCircle2 size={12} />
                        <span className="text-[8px] font-black uppercase tracking-widest">Live Schema</span>
                      </div>
                    </div>
                    <div className="md:w-3/4 p-10 bg-white flex flex-col justify-center space-y-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Format Descriptor</label>
                        <div className="relative group">
                          <FileText size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                          <Input
                            value={parameters.bankPassbookSettings.formatName}
                            onChange={(e) => updateBankSettings('formatName', e.target.value)}
                            className="h-11 pl-11 bg-slate-50 border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:bg-white transition-all shadow-inner"
                            placeholder="IDENT_V1"
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Registry Category</label>
                        <div className="relative group">
                          <Database size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 z-10" />
                          <Select
                            value={parameters.bankPassbookSettings.accountType}
                            onChange={(value) => updateBankSettings('accountType', value)}
                            className="w-full h-11 balanced-lux-select"
                          >
                            <Option value="Saving Bank - SE">Saving Bank - SE</Option>
                            <Option value="Current Account">Current Account</Option>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Page Settings Section */}
                {activeTab === 'page' && (
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden text-slate-900">
                    <div className="bg-slate-900 px-6 py-3.5 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-white">
                        <Layers size={16} className="text-indigo-400" />
                        <h2 className="text-[10px] font-black uppercase tracking-widest">Dimension Mapping</h2>
                      </div>
                    </div>
                    <div className="p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {[
                        { label: 'System Format', field: 'bankFormat', icon: <Building2 size={14} /> },
                        { label: 'Total Pages', field: 'totalPages', icon: <Hash size={14} /> },
                        { label: 'Line Density', field: 'linesPerPage', icon: <FileText size={14} /> },
                        { label: 'Sequence Start', field: 'lineStartNumber', icon: <ChevronRight size={14} /> },
                        { label: 'Level Hierarchy', field: 'incrementLevel', icon: <Layers size={14} /> }
                      ].map((item) => (
                        <div key={item.field} className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{item.label}</label>
                          <div className="relative group">
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors uppercase">{item.icon}</div>
                            <Input
                              value={(parameters.pageSettings as any)[item.field]}
                              onChange={(e) => updatePageSettings(item.field as any, e.target.value)}
                              className="h-10 pl-10 bg-slate-50 border-slate-100 rounded-xl text-xs font-bold text-slate-700 transition-all focus:bg-white shadow-inner"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Table Sections */}
                {(activeTab === 'detail' || activeTab === 'first') && (
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[400px]">
                    <div className={`px-6 py-3 flex items-center justify-between border-b ${activeTab === 'detail' ? 'bg-indigo-600 border-indigo-500' : 'bg-emerald-600 border-emerald-500'}`}>
                      <div className="flex items-center gap-4 text-white">
                        <div className="flex items-center gap-2">
                          <Layout size={16} />
                          <h2 className="text-[10px] font-black uppercase tracking-widest">{activeTab === 'detail' ? 'Transaction Schema' : 'Manifest Registry'}</h2>
                        </div>
                        <div className="h-4 w-px bg-white/20" />
                        <Input
                          value={activeTab === 'detail' ? parameters.detailPageSetting.bankFormat : parameters.firstPageSetting.formatForBank}
                          onChange={(e) => {
                            const val = e.target.value;
                            setParameters(prev => {
                              if (activeTab === 'detail') return { ...prev, detailPageSetting: { ...prev.detailPageSetting, bankFormat: val } };
                              return { ...prev, firstPageSetting: { ...prev.firstPageSetting, formatForBank: val } };
                            });
                          }}
                          className="h-7 w-40 bg-white/10 border-white/20 text-[10px] font-bold text-white rounded-lg pl-4 placeholder:text-white/30"
                          placeholder="Map Key..."
                        />
                      </div>
                    </div>
                    <div className="flex-1 overflow-auto p-2 bg-white">
                      <Table
                        columns={activeTab === 'detail' ? detailColumns : firstPageColumns}
                        dataSource={activeTab === 'detail' ? parameters.detailPageSetting.fields : parameters.firstPageSetting.fields}
                        pagination={false}
                        size="small"
                        className={`balanced-ledger-table ${activeTab === 'detail' ? 'indigo-schema' : 'emerald-schema'}`}
                        rowClassName={(record, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'}
                      />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Global Footer */}
        <div className="px-5 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between opacity-70 shrink-0">
          <div className="flex items-center gap-2">
            <Building2 size={11} className="text-slate-400" />
            <div className="flex items-center gap-2.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Trust Ledger Admin</span>
              <div className="w-px h-3 bg-slate-200" />
              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Protocol v2.9</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-indigo-500">
            <ShieldCheck size={11} />
            <span className="text-[9px] font-black uppercase tracking-widest italic opacity-80">Encryption Active</span>
          </div>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        
        .balanced-lux-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          padding-left: 36px !important;
          height: 44px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 12px !important;
          font-weight: 700 !important;
          font-size: 14px !important;
          color: #334155 !important;
        }

        .balanced-lux-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 1px solid #6366f1 !important;
        }

        .balanced-ledger-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 10px 16px !important;
          border-bottom: 2px solid #f1f5f9 !important;
        }

        .balanced-ledger-table .ant-table-tbody > tr > td {
          padding: 8px 16px !important;
          font-weight: 700 !important;
          font-size: 11px !important;
          color: #475569 !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default PassbookParameterSetting;
