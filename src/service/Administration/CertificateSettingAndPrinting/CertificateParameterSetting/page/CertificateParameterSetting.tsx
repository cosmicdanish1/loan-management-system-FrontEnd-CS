// page/CertificateParameterSetting.tsx

import React, { useState } from 'react';
import {
  ConfigProvider,
  Input,
  Select,
  Table,
  Checkbox
} from 'antd';
import {
  Settings,
  Search,
  Save,
  X,
  FileText,
  Layout,
  Database,
  Building2,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const { Option } = Select;

interface CertificateField {
  key: string;
  name: string;
  field: string;
  row: number;
  col: number;
  visible: boolean;
  inWo: string;
  length: number;
}

interface CertificateParameterData {
  formatName: string;
  accountType: string;
  detailFormatName: string;
  fields: CertificateField[];
}

const CertificateParameterSetting: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'format' | 'detail'>('format');
  const [data, setData] = useState<CertificateParameterData>({
    formatName: '',
    accountType: 'Fixed Deposit - FD',
    detailFormatName: '',
    fields: [
      { key: '1', name: 'Member Name', field: 'memberName', row: 1, col: 1, visible: true, inWo: '', length: 50 },
      { key: '2', name: 'Certificate No', field: 'certificateNo', row: 2, col: 1, visible: true, inWo: '', length: 20 },
      { key: '3', name: 'Deposit Amount', field: 'depositAmount', row: 3, col: 1, visible: true, inWo: '', length: 15 },
      { key: '4', name: 'Interest Rate', field: 'interestRate', row: 4, col: 1, visible: true, inWo: '', length: 10 },
      { key: '5', name: 'Maturity Date', field: 'maturityDate', row: 5, col: 1, visible: true, inWo: '', length: 12 }
    ]
  });

  const updateField = (field: keyof CertificateParameterData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const updateTableField = (key: string, field: keyof CertificateField, value: any) => {
    setData(prev => ({
      ...prev,
      fields: prev.fields.map(item => item.key === key ? { ...item, [field]: value } : item)
    }));
  };

  const handleFind = () => console.log('Find certificate parameters');
  const handleSave = () => console.log('Saving certificate parameters:', data);
  const handleExit = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  const columns = [
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Display Name</span>,
      dataIndex: 'name',
      key: 'name',
      width: '22%',
      render: (text: string, record: CertificateField) => (
        <Input
          value={text}
          onChange={(e) => updateTableField(record.key, 'name', e.target.value)}
          className="h-8 text-[11px] font-bold border-slate-100 bg-slate-50/50 rounded-lg focus:bg-white"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Data Key</span>,
      dataIndex: 'field',
      key: 'field',
      width: '18%',
      render: (text: string, record: CertificateField) => (
        <Input
          value={text}
          onChange={(e) => updateTableField(record.key, 'field', e.target.value)}
          className="h-8 text-[11px] font-mono font-bold border-slate-100 bg-slate-50/50 rounded-lg text-indigo-600 focus:bg-white"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Row</span>,
      dataIndex: 'row',
      key: 'row',
      align: 'center' as const,
      width: '10%',
      render: (value: number, record: CertificateField) => (
        <Input
          type="number"
          value={value}
          onChange={(e) => updateTableField(record.key, 'row', parseInt(e.target.value) || 0)}
          className="h-8 text-[11px] font-bold text-center border-slate-100 bg-slate-50/50 rounded-lg"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Col</span>,
      dataIndex: 'col',
      key: 'col',
      align: 'center' as const,
      width: '10%',
      render: (value: number, record: CertificateField) => (
        <Input
          type="number"
          value={value}
          onChange={(e) => updateTableField(record.key, 'col', parseInt(e.target.value) || 0)}
          className="h-8 text-[11px] font-bold text-center border-slate-100 bg-slate-50/50 rounded-lg"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Active</span>,
      dataIndex: 'visible',
      key: 'visible',
      align: 'center' as const,
      width: '8%',
      render: (visible: boolean, record: CertificateField) => (
        <Checkbox
          checked={visible}
          onChange={(e) => updateTableField(record.key, 'visible', e.target.checked)}
          className="transform scale-90"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Len</span>,
      dataIndex: 'length',
      key: 'length',
      align: 'center' as const,
      width: '10%',
      render: (value: number, record: CertificateField) => (
        <Input
          type="number"
          value={value}
          onChange={(e) => updateTableField(record.key, 'length', parseInt(e.target.value) || 0)}
          className="h-8 text-[11px] font-black text-indigo-500 text-center border-slate-100 bg-slate-50/50 rounded-lg"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Word Mode</span>,
      dataIndex: 'inWo',
      key: 'inWo',
      render: (text: string, record: CertificateField) => (
        <Input
          value={text}
          onChange={(e) => updateTableField(record.key, 'inWo', e.target.value)}
          className="h-8 text-[11px] font-bold border-slate-100 bg-slate-50/50 rounded-lg focus:bg-white placeholder:text-slate-300"
          placeholder="e.g. UPPER"
        />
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
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Balanced Premium Header */}
        <div className="bg-slate-900 px-4 py-3 flex items-center justify-between z-10 shrink-0 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <Settings size={18} />
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-tight leading-none uppercase">Certificate Configurator</h1>
              <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none text-indigo-400">
                <Database size={10} /> Administrative Registry Terminal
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

        {/* Tab Selection */}
        <div className="bg-white border-b border-slate-200 px-4 flex gap-1 shrink-0 shadow-sm">
          {[
            { id: 'format', label: 'Identity Format', icon: <FileText size={14} /> },
            { id: 'detail', label: 'Field Registry', icon: <Layout size={14} /> },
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
                <motion.div layoutId="activeTabCertBalanced" className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-hidden relative bg-slate-50/50">
          <AnimatePresence mode="wait">
            {activeTab === 'format' ? (
              <motion.div
                key="format"
                initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                className="h-full p-5"
              >
                <div className="max-w-4xl mx-auto flex flex-col md:flex-row bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[250px]">
                  <div className="md:w-1/3 bg-slate-900 p-8 text-white relative flex flex-col justify-between">
                    <div className="bg-indigo-500/10 w-fit p-3 rounded-xl mb-4 text-indigo-400 border border-indigo-500/20">
                      <FileText size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-black uppercase tracking-tight mb-2">Registry Link</h2>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-relaxed">Map primary ledger identifiers for document generation.</p>
                    </div>
                  </div>
                  <div className="md:w-2/3 p-10 grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Format Identity</label>
                      <Input
                        value={data.formatName}
                        onChange={(e) => updateField('formatName', e.target.value)}
                        className="h-10 bg-slate-50 border-slate-100 rounded-xl text-xs font-bold text-slate-700 focus:bg-white transition-all shadow-inner"
                        placeholder="e.g. STD_FD_V1"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Account Category</label>
                      <Select
                        value={data.accountType}
                        onChange={(value) => updateField('accountType', value)}
                        className="w-full h-10 balanced-cert-select"
                      >
                        <Option value="Fixed Deposit - FD">Fixed Deposit - FD</Option>
                        <Option value="Savings Account - SA">Savings Account - SA</Option>
                      </Select>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="detail"
                initial={{ opacity: 0, x: 5 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -5 }}
                className="h-full p-4 flex flex-col"
              >
                <div className="bg-slate-900 px-6 py-4 rounded-t-2xl flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-4 text-white">
                    <div className="flex items-center gap-2">
                      <Layout size={16} className="text-indigo-400" />
                      <h2 className="text-[11px] font-black uppercase tracking-widest leading-none">Global Field Matrix</h2>
                    </div>
                    <div className="h-4 w-px bg-white/20 mx-2" />
                    <Input
                      value={data.detailFormatName}
                      onChange={(e) => updateField('detailFormatName', e.target.value)}
                      className="h-8 w-40 bg-white/5 border-white/10 text-[10px] font-bold text-white rounded-lg pl-4 focus:bg-white/10 transition-all placeholder:text-white/20"
                      placeholder="Legacy Map Key..."
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Protocol Active</span>
                  </div>
                </div>
                <div className="flex-1 overflow-auto bg-white border border-slate-200 border-t-0 rounded-b-2xl">
                  <Table
                    columns={columns}
                    dataSource={data.fields}
                    pagination={false}
                    size="small"
                    className="balanced-cert-table"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Global Footer */}
        <div className="px-5 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between opacity-70 shrink-0">
          <div className="flex items-center gap-3">
            <Building2 size={11} className="text-slate-400" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Document Registry Logic v1.4.2</span>
          </div>
          <div className="flex items-center gap-4 text-indigo-400">
            <span className="text-[9px] font-black uppercase tracking-widest italic decoration-indigo-200 underline underline-offset-4">Build_2024_01_PROD</span>
          </div>
        </div>
      </div>

      <style>{`
        .balanced-cert-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          height: 40px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 12px !important;
          font-weight: 700 !important;
          font-size: 13px !important;
          color: #334155 !important;
        }
        
        .balanced-cert-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 1px solid #6366f1 !important;
        }

        .balanced-cert-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 12px 16px !important;
          border-bottom: 2px solid #f1f5f9 !important;
        }

        .balanced-cert-table .ant-table-tbody > tr > td {
          padding: 6px 16px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default CertificateParameterSetting;
