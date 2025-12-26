import React, { useState } from 'react';
import {
  Input,
  Button,
  Card,
  Typography,
  Table,
  Checkbox,
  message,
  Row,
  Col,
  Space,
  Tag,
  Tooltip,
  Modal
} from 'antd';
import {
  SettingOutlined,
  PlusOutlined,
  SaveOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  BlockOutlined,
  SolutionOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { apiService } from '../../../../../../services/api';

const { Text, Title } = Typography;

interface TrialBalanceItem {
  key: string;
  srNo: number;
  particulars: string;
  code: string;
  rangeFrom: string;
  rangeTo: string;
  opening: string;
  dr: string;
  currentReceipt: string;
  progressivePayment: string;
  balanceCredit: string;
  balanceDebit: string;
  titleForTotal: string;
  selected: boolean;
}

const DefineBalanceSheet: React.FC = () => {
  const [scheduleName, setScheduleName] = useState<string>('');
  const [templateName, setTemplateName] = useState<string>('');
  const [branchName, setBranchName] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  const [tableData, setTableData] = useState<TrialBalanceItem[]>(() => {
    return Array.from({ length: 20 }, (_, index) => ({
      key: `${index + 1}`,
      srNo: index + 1,
      particulars: '',
      code: '',
      rangeFrom: '',
      rangeTo: '',
      opening: '',
      dr: '',
      currentReceipt: '',
      progressivePayment: '',
      balanceCredit: '',
      balanceDebit: '',
      titleForTotal: '',
      selected: false
    }));
  });

  const handleRowSelect = (key: string, checked: boolean) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, selected: checked } : item
      )
    );
  };

  const addNewRow = () => {
    const newRow: TrialBalanceItem = {
      key: `${tableData.length + 1}`,
      srNo: tableData.length + 1,
      particulars: '',
      code: '',
      rangeFrom: '',
      rangeTo: '',
      opening: '',
      dr: '',
      currentReceipt: '',
      progressivePayment: '',
      balanceCredit: '',
      balanceDebit: '',
      titleForTotal: '',
      selected: false
    };
    setTableData(prev => [...prev, newRow]);
  };

  const deleteSelectedRows = () => {
    const selectedCount = tableData.filter(r => r.selected).length;
    if (selectedCount === 0) return;

    Modal.confirm({
      title: 'Delete Rows',
      content: `Are you sure you want to delete ${selectedCount} selected rows?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: () => {
        setTableData(prev => prev.filter(item => !item.selected).map((item, idx) => ({ ...item, srNo: idx + 1 })));
      }
    });
  };

  const updateTableData = (key: string, field: keyof TrialBalanceItem, value: any) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, [field]: value } : item
      )
    );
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
        'BS'
      );

      if (response.success) {
        message.success(`Balance Sheet Schedule saved successfully! ID: ${response.data?.scheduleId}`);
      } else {
        message.error(response.error || 'Failed to save schedule');
      }
    } catch (error) {
      console.error('Error saving schedule:', error);
      message.error('Failed to save schedule');
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnsType<TrialBalanceItem> = [
    {
      title: '',
      dataIndex: 'selected',
      key: 'selected',
      width: 50,
      fixed: 'left',
      align: 'center',
      render: (_, record) => (
        <Checkbox
          checked={record.selected}
          onChange={(e) => handleRowSelect(record.key, e.target.checked)}
        />
      ),
    },
    {
      title: 'Sr.',
      dataIndex: 'srNo',
      key: 'srNo',
      width: 60,
      align: 'center',
      render: (val) => <Text type="secondary" className="font-mono text-xs">{val}</Text>
    },
    {
      title: 'Particulars / Schedule Head',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 250,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'particulars', e.target.value)}
          variant="borderless"
          placeholder="Head name..."
          className="hover:bg-teal-50/30 transition-colors focus:bg-white"
        />
      ),
    },
    {
      title: 'Asset/Liab Range',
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
              variant="borderless"
              placeholder="e.g. L1000"
              className="text-center bg-teal-50/20 font-medium"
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
              variant="borderless"
              placeholder="e.g. L1999"
              className="text-center bg-teal-50/20 font-medium"
            />
          ),
        },
      ],
    },
    {
      title: 'Opening Bal',
      dataIndex: 'opening',
      key: 'opening',
      width: 120,
      align: 'right',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'opening', e.target.value)}
          variant="borderless"
          placeholder="0.00"
          className="text-right"
        />
      )
    },
    {
      title: 'Summary Title',
      dataIndex: 'titleForTotal',
      key: 'titleForTotal',
      width: 150,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'titleForTotal', e.target.value)}
          variant="borderless"
          placeholder="Group Total"
          className="text-xs italic"
        />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f1f5f9] p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-indigo-700 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
              <SolutionOutlined className="text-white text-2xl" />
            </div>
            <div>
              <Title level={2} style={{ margin: 0, color: '#1e293b' }}>Balance Sheet Definition</Title>
              <Text type="secondary" className="text-base text-slate-500">Define your structural schedules for financial statements</Text>
            </div>
          </div>
          <Space className="mt-4 md:mt-0">
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={handleSave}
              loading={saving}
              className="h-11 px-6 bg-indigo-700 hover:bg-indigo-800 border-none shadow-md shadow-indigo-100 font-bold"
            >
              Save Schedule
            </Button>
          </Space>
        </div>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={8}>
            <div className="space-y-6">
              <Card
                title={<span className="flex items-center gap-2"><SettingOutlined className="text-indigo-600" /> Structure Configuration</span>}
                className="shadow-sm border-none rounded-2xl"
              >
                <div className="space-y-5">
                  <div>
                    <Text strong className="text-[10px] text-slate-400 uppercase tracking-widest block mb-2">Schedule Name</Text>
                    <Input
                      prefix={<BlockOutlined className="text-slate-300" />}
                      value={scheduleName}
                      onChange={(e) => setScheduleName(e.target.value)}
                      placeholder="e.g. Liabilities Schedule"
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div>
                    <Text strong className="text-[10px] text-slate-400 uppercase tracking-widest block mb-2">Template Version</Text>
                    <Input
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="e.g. Format 2024"
                      className="h-11 rounded-xl"
                    />
                  </div>
                </div>
              </Card>

              <Card className="bg-gradient-to-br from-indigo-700 to-blue-800 border-none text-white shadow-xl rounded-2xl p-2">
                <div className="flex items-start gap-4 p-4">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <InfoCircleOutlined className="text-white text-xl" />
                  </div>
                  <div>
                    <Title level={5} className="text-white m-0">Definition Guide</Title>
                    <Text className="text-indigo-100 text-xs mt-2 block opacity-80 leading-relaxed">
                      Rows added here define the structure of the Balance Sheet.
                      You can group accounts by specifying range from starting code to ending code.
                    </Text>
                  </div>
                </div>
              </Card>
            </div>
          </Col>

          <Col xs={24} lg={16}>
            <Card
              className="shadow-sm border-none rounded-2xl overflow-hidden"
              styles={{ body: { padding: 0 } }}
            >
              <div className="p-4 flex items-center justify-between border-b bg-white">
                <Tag color="indigo" className="px-4 py-1 rounded-full border-none font-bold text-xs uppercase tracking-wider">
                  Structure Items: {tableData.filter(r => r.particulars).length}
                </Tag>
                <Space>
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={deleteSelectedRows}
                    disabled={!tableData.some(r => r.selected)}
                    size="small"
                  />
                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={addNewRow}
                    size="small"
                    className="border-indigo-200 text-indigo-600"
                  >
                    Add Row
                  </Button>
                </Space>
              </div>

              <Table
                columns={columns}
                dataSource={tableData}
                pagination={{
                  pageSize: 10,
                  className: "px-4 pb-4"
                }}
                scroll={{ x: 800, y: 500 }}
                bordered={false}
                size="middle"
              />
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default DefineBalanceSheet;
