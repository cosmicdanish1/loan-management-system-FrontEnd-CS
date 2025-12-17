import React, { useState } from 'react';
import { apiService } from '../../../../../../services/api';
import { DatePicker, Select, Input, Row, Col, Table, Button, Space } from 'antd';
import { PlusOutlined, SaveOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
const { Option } = Select;

interface VoucherEntry {
  key: string;
  srnc: number;
  head: string;
  description: string;
  payment: number;
  receipt: number;
}

const ReceiptPaymentVoucher: React.FC = () => {
  const [date, setDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [voucherNo, setVoucherNo] = useState<string>('');
  const [vchrType, setVchrType] = useState<string>('Receipt');
  const [mode, setMode] = useState<string>('Cash');
  const [memberNo, setMemberNo] = useState<string>('12345');
  const [narration, setNarration] = useState<string>('Payment for services');
  const [chequeNo, setChequeNo] = useState<string>('');
  const [bank, setBank] = useState<string>('');
  const [chequeDate, setChequeDate] = useState<Dayjs | null>(null);
  const [totalAmount, setTotalAmount] = useState<string>('');
  const [voucherList, setVoucherList] = useState<string[]>([]);

  React.useEffect(() => {
    fetchVoucherList();
  }, []);

  const fetchVoucherList = async () => {
    try {
      const response = await apiService.getAllVoucherNos();
      if (response.success && Array.isArray(response.data)) {
        setVoucherList(response.data);
      } else {
        console.warn('Voucher list response data is not an array:', response.data);
        setVoucherList([]);
      }
    } catch (error) {
      console.error('Error fetching voucher list:', error);
      setVoucherList([]);
    }
  };

  const [entries, setEntries] = useState<VoucherEntry[]>([
    {
      key: '1',
      srnc: 1,
      head: '',
      description: '',
      payment: 0,
      receipt: 0,
    }
  ]);

  const banks = ['SBI', 'HDFC', 'ICICI', 'Axis Bank', 'PNB', 'BOI'];

  const columns = [
    {
      title: 'Sr.',
      dataIndex: 'srnc',
      key: 'srnc',
      width: 40,
    },
    {
      title: 'Account Head',
      dataIndex: 'head',
      key: 'head',
      render: (text: string, record: VoucherEntry) => (
        <Input
          value={text}
          onChange={(e) => updateEntry(record.key, 'head', e.target.value)}
          placeholder="Account head"
          size="small"
        />
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text: string, record: VoucherEntry) => (
        <Input
          value={text}
          onChange={(e) => updateEntry(record.key, 'description', e.target.value)}
          placeholder="Description"
          size="small"
        />
      ),
    },
    {
      title: 'Debit',
      dataIndex: 'payment',
      key: 'payment',
      width: 100,
      render: (value: number, record: VoucherEntry) => (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => updateEntry(record.key, 'payment', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          size="small"
        />
      ),
    },
    {
      title: 'Credit',
      dataIndex: 'receipt',
      key: 'receipt',
      width: 100,
      render: (value: number, record: VoucherEntry) => (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => updateEntry(record.key, 'receipt', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          size="small"
        />
      ),
    },
    {
      title: '',
      key: 'action',
      width: 40,
      render: (_: any, record: VoucherEntry) => (
        <Button
          type="text"
          danger
          size="small"
          icon={<DeleteOutlined />}
          onClick={() => removeEntry(record.key)}
        />
      ),
    },
  ];

  const updateEntry = (key: string, field: string, value: any) => {
    setEntries(prev => prev.map(entry =>
      entry.key === key ? { ...entry, [field]: value } : entry
    ));
  };

  const addEntry = () => {
    const newEntry: VoucherEntry = {
      key: (entries.length + 1).toString(),
      srnc: entries.length + 1,
      head: '',
      description: '',
      payment: 0,
      receipt: 0,
    };
    setEntries(prev => [...prev, newEntry]);
  };

  const removeEntry = (key: string) => {
    if (entries.length > 1) {
      setEntries(prev => prev.filter(entry => entry.key !== key));
    }
  };

  const calculateTotals = () => {
    const totalPayment = entries.reduce((sum, entry) => sum + (entry.payment || 0), 0);
    const totalReceipt = entries.reduce((sum, entry) => sum + (entry.receipt || 0), 0);
    return { totalPayment, totalReceipt };
  };

  const { totalPayment, totalReceipt } = calculateTotals();

  const handleVoucherSelect = async (value: string) => {
    setVoucherNo(value);
    if (!value) return;

    try {
      const response = await apiService.getVoucherByNo(value);
      if (response.success && response.data) {
        const data = response.data;
        setDate(dayjs(data.trans_date));
        setVchrType(data.dr_cr);
        setMode(data.mode);
        setMemberNo(data.member_no.toString());
        setNarration(data.narration);

        if (data.mode === 'Cheque' || data.mode === 'Bank Transfer') {
          setChequeNo(data.cheque_no || '');
          setBank(data.bank_name || '');
          setChequeDate(data.cheque_date ? dayjs(data.cheque_date) : null);
        }

        setEntries([{
          key: '1',
          srnc: 1,
          head: data.head_code,
          description: data.head_name,
          payment: data.dr_cr === 'Payment' ? Number(data.amount) : 0,
          receipt: data.dr_cr === 'Receipt' ? Number(data.amount) : 0,
        }]);
      } else {
        alert('Voucher not found');
      }
    } catch (error) {
      console.error(error);
      alert('Error fetching voucher');
    }
  };



  const handleSave = () => {
    // Validate entries
    if (totalPayment !== totalReceipt) {
      alert('Debit and Credit amounts must be equal');
      return;
    }

    if (!date || !voucherNo) {
      alert('Please fill all required fields');
      return;
    }

    // Save logic here
    alert('Voucher saved successfully');
  };

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white p-2">
      <div className="w-full space-y-2">

        {/* Header */}
        <div className="flex items-center justify-between p-2 border-b">
          <h1 className="text-sm font-medium">Receipt/Payment Voucher</h1>
          <Space size="small">
            <Button type="default" icon={<SaveOutlined />} onClick={handleSave} size="small">Save</Button>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} size="small">Post</Button>

          </Space>
        </div>

        {/* Form */}
        <div className="p-2 border rounded">
          <Row gutter={8}>
            <Col span={6}>
              <label className="text-xs">Date *</label>
              <DatePicker
                value={date}
                onChange={setDate}
                className="w-full"
                format="DD-MMM-YYYY"
                size="small"
              />
            </Col>
            <Col span={6}>
              <label className="text-xs">Voucher No. *</label>
              <Select
                value={voucherNo}
                onChange={handleVoucherSelect}
                className="w-full"
                placeholder="Select Voucher No"
                size="small"
                showSearch
                optionFilterProp="children"
              >
                {Array.isArray(voucherList) && voucherList.map(v => (
                  <Option key={v} value={v}>{v}</Option>
                ))}
              </Select>
            </Col>
            <Col span={6}>
              <label className="text-xs">Voucher Type *</label>
              <div className="text-sm p-1 bg-gray-50 border rounded">{vchrType || 'Receipt'}</div>
            </Col>
            <Col span={6}>
              <label className="text-xs">Payment Mode *</label>
              <div className="text-sm p-1 bg-gray-50 border rounded">{mode || 'Cash'}</div>
            </Col>
          </Row>

          <Row gutter={8} className="mt-2">
            <Col span={6}>
              <label className="text-xs">Member No. *</label>
              <div className="text-sm p-1 bg-gray-50 border rounded">{memberNo || '12345'}</div>
            </Col>
            <Col span={18}>
              <label className="text-xs">Narration *</label>
              <div className="text-sm p-1 bg-gray-50 border rounded">{narration || 'Payment for services'}</div>
            </Col>
          </Row>

          {(mode === 'Cheque' || mode === 'Bank Transfer') && (
            <Row gutter={8} className="mt-2">
              <Col span={6}>
                <label className="text-xs">Cheque No. *</label>
                <div className="text-sm p-1 bg-gray-50 border rounded h-7 flex items-center">{chequeNo || '-'}</div>
              </Col>
              <Col span={6}>
                <label className="text-xs">Bank *</label>
                <div className="text-sm p-1 bg-gray-50 border rounded h-7 flex items-center">{bank || '-'}</div>
              </Col>
              <Col span={6}>
                <label className="text-xs">Cheque Date *</label>
                <div className="text-sm p-1 bg-gray-50 border rounded h-7 flex items-center">
                  {chequeDate ? chequeDate.format('DD-MMM-YYYY') : '-'}
                </div>
              </Col>
              <Col span={6}>
                <label className="text-xs">Amount *</label>
                <div className="text-sm p-1 bg-gray-50 border rounded h-7 flex items-center">
                  ₹ {totalAmount || '0.00'}
                </div>
              </Col>
            </Row>
          )}
        </div>

        {/* Entries Table */}
        <div className="border rounded">
          <div className="flex items-center justify-between p-2 border-b bg-gray-50">
            <span className="text-sm font-medium">Entries</span>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={addEntry}
              size="small"
            >
              Add
            </Button>
          </div>

          <Table
            columns={columns}
            dataSource={entries}
            pagination={false}
            size="small"
            summary={() => (
              <Table.Summary>
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={3}>
                    <strong>Total</strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3}>
                    <strong>₹{totalPayment.toFixed(2)}</strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={4}>
                    <strong>₹{totalReceipt.toFixed(2)}</strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={5}></Table.Summary.Cell>
                </Table.Summary.Row>
              </Table.Summary>
            )}
          />

          {totalPayment !== totalReceipt && (
            <div className="p-2 bg-yellow-50 border-t text-xs text-orange-600">
              ⚠️ Balance difference: ₹{Math.abs(totalPayment - totalReceipt).toFixed(2)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceiptPaymentVoucher;
