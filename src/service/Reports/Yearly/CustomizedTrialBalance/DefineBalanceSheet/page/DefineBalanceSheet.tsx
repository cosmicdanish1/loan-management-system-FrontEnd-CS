import React, { useState, useEffect } from 'react';
import { Input, Button, Card, Typography, Table, Checkbox, message, Select, Row, Col, Space } from 'antd';
import { SettingOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { apiService } from '../../../../../../services/api';

const { Text, Title } = Typography;
const { Option } = Select;

interface BalanceSheetItem {
  key: string;
  srNo: number;
  particulars: string;
  rangeFrom: string;
  rangeTo: string;
  selected: boolean;
}

const DefineBalanceSheet: React.FC = () => {
  const [scheduleName, setScheduleName] = useState<string>('');
  const [templateName, setTemplateName] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<number | null>(null);

  const [tableData, setTableData] = useState<BalanceSheetItem[]>(() => {
    return Array.from({ length: 20 }, (_, index) => ({
      key: `${index + 1}`,
      srNo: index + 1,
      particulars: '',
      rangeFrom: '',
      rangeTo: '',
      selected: false
    }));
  });

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await apiService.getAllReportSchedules('BS');
      if (response.success) {
        setSchedules(response.data);
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  const loadScheduleDetails = async (id: number) => {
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
            rangeFrom: detail ? detail.code_from : '',
            rangeTo: detail ? detail.code_to : '',
            selected: false
          };
        });
        setTableData(newTableData);
        setSelectedScheduleId(id);
        message.success(`Loaded schedule: ${schedule.schedule_name}`);
      }
    } catch (error) {
      console.error('Error loading schedule details:', error);
      message.error('Failed to load schedule details');
    } finally {
      setLoading(false);
    }
  };

  const handleRowSelect = (key: string, checked: boolean) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, selected: checked } : item
      )
    );
  };

  const addNewRow = () => {
    const newRow: BalanceSheetItem = {
      key: Date.now().toString(),
      srNo: tableData.length + 1,
      particulars: '',
      rangeFrom: '',
      rangeTo: '',
      selected: false
    };
    setTableData(prev => [...prev, newRow]);
  };

  const removeRow = (key: string) => {
    setTableData(prev => {
      const filtered = prev.filter(item => item.key !== key);
      return filtered.map((item, index) => ({ ...item, srNo: index + 1 }));
    });
  };

  const updateTableData = (key: string, field: keyof BalanceSheetItem, value: any) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, [field]: value } : item
      )
    );
  };

  const handleReset = () => {
    setScheduleName('');
    setTemplateName('');
    setSelectedScheduleId(null);

    const resetData = Array.from({ length: 20 }, (_, index) => ({
      key: `${index + 1}`,
      srNo: index + 1,
      particulars: '',
      rangeFrom: '',
      rangeTo: '',
      selected: false
    }));

    setTableData(resetData);
    message.info('Form reset');
  };

  const handleSave = async () => {
    if (!scheduleName || !templateName) {
      message.error('Please enter Schedule Name and Template Name');
      return;
    }

    const validRows = tableData.filter(row =>
      row.particulars.trim() && row.rangeFrom.trim() && row.rangeTo.trim()
    );

    if (validRows.length === 0) {
      message.error('Please add at least one valid row with Particulars and Range');
      return;
    }

    setSaving(true);
    try {
      const details = validRows.map(row => ({
        particulars: row.particulars,
        code_from: row.rangeFrom,
        code_to: row.rangeTo
      }));

      const response = await apiService.createReportSchedule(
        scheduleName,
        templateName,
        details,
        'BS',
        selectedScheduleId || undefined
      );

      if (response.success) {
        message.success(`Balance Sheet Schedule saved successfully! ${validRows.length} line items added.`);
        fetchSchedules();
      } else {
        message.error('Failed to save schedule.');
      }
    } catch (error) {
      console.error('Error saving schedule:', error);
      message.error('Failed to save schedule.');
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnsType<BalanceSheetItem> = [
    {
      title: '',
      dataIndex: 'selected',
      key: 'selected',
      width: 40,
      render: (_, record) => (
        <Checkbox
          checked={record.selected}
          onChange={(e) => handleRowSelect(record.key, e.target.checked)}
        />
      ),
    },
    {
      title: 'Sr.No',
      dataIndex: 'srNo',
      key: 'srNo',
      width: 60,
      align: 'center',
    },
    {
      title: 'Particulars (Schedule Head Name)',
      dataIndex: 'particulars',
      key: 'particulars',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'particulars', e.target.value)}
          className="hover:bg-slate-50 transition-colors"
          placeholder="e.g. Loans and Advances"
          size="small"
        />
      ),
    },
    {
      title: 'Range (GL Codes)',
      children: [
        {
          title: 'From Code',
          dataIndex: 'rangeFrom',
          key: 'rangeFrom',
          width: 120,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => updateTableData(record.key, 'rangeFrom', e.target.value)}
              className="hover:bg-slate-50 transition-colors"
              placeholder="L1001"
              size="small"
            />
          ),
        },
        {
          title: 'To Code',
          dataIndex: 'rangeTo',
          key: 'rangeTo',
          width: 120,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => updateTableData(record.key, 'rangeTo', e.target.value)}
              className="hover:bg-slate-50 transition-colors"
              placeholder="L1999"
              size="small"
            />
          ),
        },
      ],
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      align: 'center',
      render: (_, record) => (
        <Button
          type="text"
          danger
          size="small"
          onClick={() => removeRow(record.key)}
          icon={<PlusOutlined rotate={45} />}
        />
      ),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto w-full">
        {/* Professional Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-lg">
              <SettingOutlined className="text-white text-xl" />
            </div>
            <div>
              <Title level={3} style={{ margin: 0 }}>Balance Sheet Definition</Title>
              <Text type="secondary">Define structural schedules for Balance Sheet items</Text>
            </div>
          </div>
          <Space>
            <Button onClick={handleReset}>Clear All</Button>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={handleSave}
              loading={saving}
              className="bg-indigo-600 border-none shadow-md hover:bg-indigo-700 font-bold"
            >
              Save Definition
            </Button>
          </Space>
        </div>

        {/* Control Panel */}
        <Card className="mb-6 shadow-sm border-t-4 border-indigo-600 rounded-xl">
          <Row gutter={[24, 16]}>
            <Col xs={24} md={12}>
              <Text strong className="block mb-1 text-slate-500 text-[10px] uppercase tracking-wider">LOAD EXISTING SCHEDULE</Text>
              <Select
                showSearch
                className="w-full"
                placeholder="Search to edit existing schedule..."
                optionFilterProp="children"
                onChange={loadScheduleDetails}
                value={selectedScheduleId as any}
                loading={loading}
              >
                {schedules.map(s => (
                  <Option key={s.id} value={s.id}>{s.schedule_name}</Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} md={6}>
              <Text strong className="block mb-1 text-slate-500 text-[10px] uppercase tracking-wider text-indigo-700">NEW SCHEDULE NAME</Text>
              <Input
                value={scheduleName}
                onChange={(e) => setScheduleName(e.target.value)}
                placeholder="e.g. Liabilities 2024"
              />
            </Col>
            <Col xs={24} md={6}>
              <Text strong className="block mb-1 text-slate-500 text-[10px] uppercase tracking-wider">TEMPLATE NAME</Text>
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g. Standard Version"
              />
            </Col>
          </Row>
        </Card>

        {/* Configuration Table */}
        <Card className="shadow-lg border-none rounded-xl overflow-hidden p-0">
          <div className="p-4 bg-white border-b border-slate-100 flex justify-between items-center">
            <Text strong className="text-slate-700">Line Items Configuration</Text>
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              onClick={addNewRow}
              size="small"
              className="border-indigo-400 text-indigo-600 hover:text-indigo-700"
            >
              Add New Line
            </Button>
          </div>
          <Table
            dataSource={tableData}
            columns={columns}
            pagination={false}
            size="small"
            scroll={{ y: 500 }}
            className="border-none"
            rowClassName={() => 'hover:bg-indigo-50/30 transition-colors'}
          />
        </Card>
      </div>
    </div>
  );
};

export default DefineBalanceSheet;
