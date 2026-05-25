import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Settings,
  Plus,
  Save,
  CheckSquare,
  Square,
  Search,
  FileSpreadsheet,
  LayoutTemplate,
  RefreshCw,
  Info
} from 'lucide-react';
import { ConfigProvider, Input, Button, Table, Select, Spin } from 'antd';
import { apiService } from '../../../../../../services/api';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const { Option } = Select;

interface TrialBalanceItem {
  key: string;
  srNo: number;
  particulars: string;
  codeFrom: string;
  codeTo: string;
  selected: boolean;
}

const DefineTrialBalance: React.FC = () => {
  const [scheduleName, setScheduleName] = useState<string>('');
  const [templateName, setTemplateName] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<number | null>(null);

  const [tableData, setTableData] = useState<TrialBalanceItem[]>(() => {
    return Array.from({ length: 20 }, (_, index) => ({
      key: `${index + 1}`,
      srNo: index + 1,
      particulars: '',
      codeFrom: '',
      codeTo: '',
      selected: false
    }));
  });

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = useCallback(async () => {
    try {
      const response = await apiService.getAllReportSchedules('TRIAL');
      if (response.success && response.data) {
        // Ensure data is an array
        const schedulesData = Array.isArray(response.data) ? response.data : [];
        setSchedules(schedulesData);
      } else {
        setSchedules([]);
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
      setSchedules([]);
    }
  }, []);

  const loadScheduleDetails = useCallback(async (id: number) => {
    setLoading(true);
    try {
      const response = await apiService.getReportScheduleDetails(id);
      if (response.success && response.data) {
        const schedule = response.data;
        setScheduleName(schedule.schedule_name);
        setTemplateName(schedule.template_name);

        const details = schedule.details || [];
        const newTableData = Array.from({ length: Math.max(20, details.length + 5) }, (_, index) => {
          const detail = details[index];
          return {
            key: `${index + 1}`,
            srNo: index + 1,
            particulars: detail ? detail.particulars : '',
            codeFrom: detail ? detail.code_from : '',
            codeTo: detail ? detail.code_to : '',
            selected: false
          };
        });
        setTableData(newTableData);
        setSelectedScheduleId(id);
        await showDialog('info', 'Success', `Loaded schedule: ${schedule.schedule_name}`);
      }
    } catch (error) {
      console.error('Error loading schedule:', error);
      await showDialog('error', 'Error', 'Failed to load schedule');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSave = useCallback(async () => {
    if (!scheduleName || !templateName) {
      await showDialog('error', 'Error', 'Please enter Schedule Name and Template Name');
      return;
    }

    const validRows = tableData.filter(row =>
      row.particulars.trim() && row.codeFrom.trim() && row.codeTo.trim()
    );

    if (validRows.length === 0) {
      await showDialog('error', 'Error', 'Please add at least one valid row');
      return;
    }

    setSaving(true);
    try {
      const details = validRows.map(row => ({
        particulars: row.particulars,
        code_from: row.codeFrom,
        code_to: row.codeTo
      }));

      const response = await apiService.createReportSchedule(
        scheduleName,
        templateName,
        details,
        'TRIAL',
        selectedScheduleId || undefined
      );

      if (response.success) {
        await showDialog('info', 'Success', `Trial Balance Schedule saved successfully!`);
        fetchSchedules();
      } else {
        await showDialog('error', 'Error', 'Failed to save schedule');
      }
    } catch (error) {
      console.error('Error saving:', error);
      await showDialog('error', 'Error', 'Failed to save schedule');
    } finally {
      setSaving(false);
    }
  }, [scheduleName, templateName, tableData, selectedScheduleId, fetchSchedules]);

  const updateRow = useCallback((key: string, field: keyof TrialBalanceItem, value: any) => {
    setTableData(prev =>
      prev.map(item => item.key === key ? { ...item, [field]: value } : item)
    );
  }, []);

  const addNewRow = useCallback(() => {
    const newRow: TrialBalanceItem = {
      key: Date.now().toString(),
      srNo: tableData.length + 1,
      particulars: '',
      codeFrom: '',
      codeTo: '',
      selected: false
    };
    setTableData(prev => [...prev, newRow]);
  }, [tableData.length]);

  const handleReset = useCallback(() => {
    setScheduleName('');
    setTemplateName('');
    setSelectedScheduleId(null);
    setTableData(Array.from({ length: 20 }, (_, index) => ({
      key: `${index + 1}`,
      srNo: index + 1,
      particulars: '',
      codeFrom: '',
      codeTo: '',
      selected: false
    })));
    showDialog('info', 'Info', 'Form reset');
  }, []);

  const columns = useMemo(() => [
    {
      title: '',
      dataIndex: 'selected',
      width: 40,
      render: (selected: boolean, record: TrialBalanceItem) => (
        <div
          onClick={() => updateRow(record.key, 'selected', !selected)}
          className="cursor-pointer flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-colors"
        >
          {selected ? <CheckSquare size={16} /> : <Square size={16} />}
        </div>
      )
    },
    {
      title: 'SR',
      dataIndex: 'srNo',
      width: 50,
      align: 'center' as const,
      render: (val: number) => <span className="text-[10px] font-bold text-slate-400">{val}</span>
    },
    {
      title: 'PARTICULARS',
      dataIndex: 'particulars',
      render: (val: string, record: TrialBalanceItem) => (
        <input
          value={val}
          onChange={(e) => updateRow(record.key, 'particulars', e.target.value)}
          className="w-full h-7 px-2 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-indigo-500 outline-none text-[11px] font-medium text-slate-700 transition-all placeholder:text-slate-300"
          placeholder="Enter description..."
        />
      )
    },
    {
      title: 'FROM CODE',
      dataIndex: 'codeFrom',
      width: 120,
      render: (val: string, record: TrialBalanceItem) => (
        <div className="relative">
          <input
            value={val}
            onChange={(e) => updateRow(record.key, 'codeFrom', e.target.value)}
            className="w-full h-7 px-2 bg-slate-50 border border-slate-100 rounded text-[10px] font-bold text-slate-600 focus:bg-white focus:border-indigo-500 outline-none transition-all uppercase text-center"
            placeholder="A1001"
          />
        </div>
      )
    },
    {
      title: 'TO CODE',
      dataIndex: 'codeTo',
      width: 120,
      render: (val: string, record: TrialBalanceItem) => (
        <input
          value={val}
          onChange={(e) => updateRow(record.key, 'codeTo', e.target.value)}
          className="w-full h-7 px-2 bg-slate-50 border border-slate-100 rounded text-[10px] font-bold text-slate-600 focus:bg-white focus:border-indigo-500 outline-none transition-all uppercase text-center"
          placeholder="A1999"
        />
      )
    }
  ], [updateRow]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 6,
          fontFamily: "'Inter', sans-serif",
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">
        <Spin spinning={loading} tip="Loading definition..." size="large">

          {/* Header */}
          <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between z-20 shadow-sm shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-2 ring-indigo-50">
                <Settings size={18} />
              </div>
              <div>
                <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">Define Trial Balance</h1>
                <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  <FileSpreadsheet size={10} className="text-indigo-500" /> FINANCIAL CONFIGURATION
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                className="h-8 px-3 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all flex items-center gap-2"
              >
                <RefreshCw size={12} />
                Reset
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="h-9 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black shadow-md shadow-indigo-100 transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
              >
                {saving ? <Spin size="small" /> : <Save size={14} />}
                Save Definition
              </button>
            </div>
          </div>

          {/* Control Bar */}
          <div className="bg-white border-b border-slate-100 px-4 py-2.5 grid grid-cols-12 gap-3 items-end shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] z-10 shrink-0">
            <div className="col-span-4 space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <Search size={10} /> Load Existing Schedule
              </label>
              <Select
                showSearch
                className="w-full !h-8"
                placeholder="Search schedule to edit..."
                optionFilterProp="children"
                onChange={loadScheduleDetails}
                value={selectedScheduleId}
                variant="borderless"
                popupClassName="!rounded-xl !shadow-xl !p-1"
                dropdownStyle={{ padding: '4px' }}
              >
                {Array.isArray(schedules) && schedules.map(s => <Option key={s.id} value={s.id}>{s.schedule_name}</Option>)}
              </Select>
            </div>

            <div className="col-span-4 space-y-1">
              <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <LayoutTemplate size={10} /> Schedule Name
              </label>
              <input
                value={scheduleName}
                onChange={e => setScheduleName(e.target.value)}
                className="w-full h-8 px-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs font-bold text-slate-700 focus:bg-white focus:border-indigo-500 outline-none transition-all placeholder:text-indigo-200"
                placeholder="e.g. FY 2024-25 Main"
              />
            </div>

            <div className="col-span-4 space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                Template Name
              </label>
              <input
                value={templateName}
                onChange={e => setTemplateName(e.target.value)}
                className="w-full h-8 px-3 bg-slate-50 border border-slate-100 rounded-lg text-xs font-bold text-slate-700 focus:bg-white focus:border-indigo-500 outline-none transition-all"
                placeholder="e.g. Standard Format"
              />
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden flex flex-col bg-slate-50/50 p-3">
            <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              {/* Table Header Action */}
              <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wide">Line Items Configuration</span>
                </div>
                <button
                  onClick={addNewRow}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-dashed border-indigo-200 text-indigo-600 rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-all text-[10px] font-bold uppercase"
                >
                  <Plus size={12} /> Add Line
                </button>
              </div>

              {/* Grid - Scrollable */}
              <div className="flex-1 overflow-auto" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                <Table
                  dataSource={tableData}
                  columns={columns as any}
                  pagination={false}
                  size="small"
                  className="custom-table border-none"
                  rowClassName="hover:bg-slate-50/80 transition-colors group"
                  sticky
                />
              </div>

              {/* Stats Footer */}
              <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 text-[10px] font-bold text-slate-400 flex justify-between items-center">
                <span>Total Rows: {tableData.length} | Valid: {tableData.filter(r => r.particulars && r.codeFrom && r.codeTo).length}</span>
                <div className="flex items-center gap-2">
                  <Info size={12} />
                  <span>Define sequential code ranges for accurate reporting</span>
                </div>
              </div>
            </div>
          </div>

        </Spin>

        {/* Custom Styles for Ant Design overrides */}
        <style>{`
          .custom-table .ant-table-thead > tr > th {
            background: #ffffff !important;
            border-bottom: 2px solid #f1f5f9 !important;
            color: #64748b !important;
            font-size: 10px !important;
            font-weight: 900 !important;
            text-transform: uppercase !important;
            letter-spacing: 0.05em !important;
            padding: 10px 8px !important;
          }
          .custom-table .ant-table-tbody > tr > td {
            padding: 4px 8px !important;
            border-bottom: 1px solid #f8fafc !important;
          }
          .custom-table .ant-table-tbody > tr:hover > td {
            background: #f8fafc !important;
          }
          .ant-select-selector {
            background-color: #f8fafc !important;
            border: 1px solid #f1f5f9 !important;
            font-size: 12px !important;
            font-weight: 600 !important;
            color: #334155 !important;
          }
          
          /* Scrollbar styling */
          .overflow-auto::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }
          
          .overflow-auto::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 4px;
          }
          
          .overflow-auto::-webkit-scrollbar-thumb {
            background: #4f46e5;
            border-radius: 4px;
          }
          
          .overflow-auto::-webkit-scrollbar-thumb:hover {
            background: #4338ca;
          }
        `}</style>
      </div>
    </ConfigProvider>
  );
};

export default DefineTrialBalance;
