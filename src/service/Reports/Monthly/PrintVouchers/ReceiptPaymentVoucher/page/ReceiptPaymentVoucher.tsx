import React, { useState, useEffect } from 'react';
import { apiService } from '../../../../../../services/api';
import { DatePicker, Select, Input, Row, Col, Table, Button, Space, Card, Typography, Divider, message } from 'antd';
import { PlusOutlined, SaveOutlined, DeleteOutlined, SearchOutlined, PrinterOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;
const { Title } = Typography;

interface VoucherEntry {
  key: string;
  srnc: number;
  head: string;
  description: string;
  payment: number;
  receipt: number;
}

const ReceiptPaymentVoucher: React.FC = () => {
  const [date, setDate] = useState<Dayjs | null>(dayjs());
  const [voucherNo, setVoucherNo] = useState<string>('');
  const [vchrType, setVchrType] = useState<string>('Receipt');
  const [mode, setMode] = useState<string>('Cash');
  const [memberNo, setMemberNo] = useState<string>('');
  const [narration, setNarration] = useState<string>('');
  const [chequeNo, setChequeNo] = useState<string>('');
  const [bank, setBank] = useState<string>('');
  const [chequeDate, setChequeDate] = useState<Dayjs | null>(null);
  const [voucherList, setVoucherList] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchVoucherList();
  }, []);

  const fetchVoucherList = async () => {
    try {
      const response = await apiService.getAllVoucherNos();
      if (response.success && Array.isArray(response.data)) {
        setVoucherList(response.data);
      } else {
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

  const columns = [
    {
      title: 'Sr.',
      dataIndex: 'srnc',
      key: 'srnc',
      width: 50,
      align: 'center' as const,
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
          className="w-full"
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
          className="w-full"
        />
      ),
    },
    {
      title: 'Debit (₹)',
      dataIndex: 'payment',
      key: 'payment',
      width: 150,
      align: 'right' as const,
      render: (value: number, record: VoucherEntry) => (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => updateEntry(record.key, 'payment', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          className="text-right w-full"
        />
      ),
    },
    {
      title: 'Credit (₹)',
      dataIndex: 'receipt',
      key: 'receipt',
      width: 150,
      align: 'right' as const,
      render: (value: number, record: VoucherEntry) => (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => updateEntry(record.key, 'receipt', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          className="text-right w-full"
        />
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 60,
      align: 'center' as const,
      render: (_: any, record: VoucherEntry) => (
        <Button
          type="text"
          danger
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

    setIsLoading(true);
    try {
      const response = await apiService.getVoucherByNo(value);
      if (response.success && response.data) {
        const data = response.data;
        setDate(dayjs(data.trans_date));
        setVchrType(data.dr_cr);
        setMode(data.mode);
        setMemberNo(data.member_no ? data.member_no.toString() : '');
        setNarration(data.narration || '');

        if (data.mode === 'Cheque' || data.mode === 'Bank Transfer') {
          setChequeNo(data.cheque_no || '');
          setBank(data.bank_name || '');
          setChequeDate(data.cheque_date ? dayjs(data.cheque_date) : null);
        } else {
          setChequeNo('');
          setBank('');
          setChequeDate(null);
        }

        setEntries([{
          key: '1',
          srnc: 1,
          head: data.head_code,
          description: data.head_name,
          payment: data.dr_cr === 'Payment' ? Number(data.amount) : 0,
          receipt: data.dr_cr === 'Receipt' ? Number(data.amount) : 0,
        }]);
        message.success('Voucher loaded successfully');
      } else {
        message.warning('Voucher not found');
      }
    } catch (error) {
      console.error(error);
      message.error('Error fetching voucher details');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    if (!voucherNo) {
      message.warning('Please select a voucher to print');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Receipt/Payment Voucher</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .org-name { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
            .voucher-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-bottom: 20px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 5px; }
            .label { font-weight: bold; width: 120px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; font-size: 12px; }
            th { background-color: #f0f0f0; }
            .text-right { text-align: right; }
            .footer { margin-top: 40px; display: flex; justify-content: space-between; padding-top: 20px; }
            .signature { border-top: 1px solid #000; padding-top: 5px; width: 150px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="voucher-title">${vchrType === 'Receipt' ? 'RECEIPT' : 'PAYMENT'} VOUCHER</div>
          </div>

          <div class="info-grid">
            <div class="col">
              <div class="row"><span class="label">Voucher No:</span> <span>${voucherNo}</span></div>
              <div class="row"><span class="label">Date:</span> <span>${date?.format('DD-MMM-YYYY') || '-'}</span></div>
              <div class="row"><span class="label">Mode:</span> <span>${mode}</span></div>
            </div>
            <div class="col">
              <div class="row"><span class="label">Member No:</span> <span>${memberNo || '-'}</span></div>
              <div class="row"><span class="label">Cheque No:</span> <span>${chequeNo || '-'}</span></div>
              <div class="row"><span class="label">Cheque Date:</span> <span>${chequeDate?.format('DD-MMM-YYYY') || '-'}</span></div>
            </div>
          </div>
          
          <div style="margin-bottom: 10px;">
            <strong>Narration:</strong> ${narration}
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 50px;">Sr.</th>
                <th>Account Head</th>
                <th>Description</th>
                <th class="text-right" style="width: 100px;">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${entries.map((entry, index) => `
                <tr>
                  <td style="text-align: center;">${index + 1}</td>
                  <td>${entry.head}</td>
                  <td>${entry.description}</td>
                  <td class="text-right">${(Math.max(entry.payment, entry.receipt)).toFixed(2)}</td>
                </tr>
              `).join('')}
              <tr>
                <td colspan="3" class="text-right"><strong>Total</strong></td>
                <td class="text-right"><strong>${Math.max(totalPayment, totalReceipt).toFixed(2)}</strong></td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="signature">Prepared By</div>
            <div class="signature">Checked By</div>
            <div class="signature">Authorized Signatory</div>
          </div>
        </body>
      </html>
    `;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    } catch (error) {
      console.error('Print error:', error);
      message.error('Failed to print voucher');
    }
  };

  const handleSave = () => {
    if (Math.abs(totalPayment - totalReceipt) > 0.01) {
      message.error('Debit and Credit amounts must be equal');
      return;
    }

    if (!date || !voucherNo) {
      message.error('Please fill all required fields');
      return;
    }

    // Save logic placeholder
    message.info('Save functionality would go here');
  };


  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-4">
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-center mb-4">
          <Title level={4} style={{ margin: 0 }}>Receipt/Payment Voucher</Title>
          <Space>
            <Button type="default" icon={<PrinterOutlined />} onClick={handlePrint}>Print</Button>
            <Button icon={<PlusOutlined />} onClick={() => {
              setVoucherNo('');
              setEntries([{ key: '1', srnc: 1, head: '', description: '', payment: 0, receipt: 0 }]);
              setMemberNo('');
              setNarration('');
              setDate(dayjs());
            }}>New</Button>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>Save</Button>
          </Space>
        </div>

        <Card className="shadow-sm mb-4">
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Search Voucher</label>
                <Select
                  value={voucherNo}
                  onChange={handleVoucherSelect}
                  className="w-full"
                  placeholder="Select Voucher No"
                  showSearch
                  optionFilterProp="children"
                  loading={isLoading}
                  suffixIcon={<SearchOutlined />}
                >
                  {Array.isArray(voucherList) && voucherList.map(v => (
                    <Option key={v} value={v}>{v}</Option>
                  ))}
                </Select>
              </div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Voucher Date</label>
                <DatePicker
                  value={date}
                  onChange={setDate}
                  className="w-full"
                  format="DD-MMM-YYYY"
                />
              </div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Voucher Type</label>
                <Input value={vchrType} readOnly className="bg-slate-50" />
              </div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Payment Mode</label>
                <Input value={mode} readOnly className="bg-slate-50" />
              </div>
            </Col>
          </Row>

          <Divider style={{ margin: '16px 0' }} />

          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Member No.</label>
                <Input value={memberNo} onChange={e => setMemberNo(e.target.value)} placeholder="Member No" />
              </div>
            </Col>
            <Col xs={24} md={18}>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Narration</label>
                <Input value={narration} onChange={e => setNarration(e.target.value)} placeholder="Narration" />
              </div>
            </Col>
          </Row>

          {(mode === 'Cheque' || mode === 'Bank Transfer') && (
            <>
              <Divider style={{ margin: '16px 0' }} />
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Cheque No.</label>
                    <Input value={chequeNo} readOnly className="bg-slate-50" />
                  </div>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Bank Name</label>
                    <Input value={bank} readOnly className="bg-slate-50" />
                  </div>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Cheque Date</label>
                    <Input value={chequeDate ? chequeDate.format('DD-MMM-YYYY') : ''} readOnly className="bg-slate-50" />
                  </div>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Amount</label>
                    <Input value={`₹ ${Math.max(totalPayment, totalReceipt).toFixed(2)}`} readOnly className="bg-slate-50 font-bold text-right" />
                  </div>
                </Col>
              </Row>
            </>
          )}
        </Card>

        <Card className="shadow-sm" title="Voucher Entries" extra={
          <Button type="dashed" icon={<PlusOutlined />} onClick={addEntry}>Add Entry</Button>
        }>
          <Table
            columns={columns}
            dataSource={entries}
            pagination={false}
            bordered
            size="small"
            summary={() => (
              <Table.Summary fixed>
                <Table.Summary.Row className="bg-slate-50">
                  <Table.Summary.Cell index={0} colSpan={3} className="text-right font-bold">
                    Total
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3} className="text-right font-bold text-red-600">
                    ₹{totalPayment.toFixed(2)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={4} className="text-right font-bold text-green-600">
                    ₹{totalReceipt.toFixed(2)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={5} />
                </Table.Summary.Row>
              </Table.Summary>
            )}
          />
          {Math.abs(totalPayment - totalReceipt) > 0.01 && (
            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm flex items-center justify-center">
              ⚠️ Debit and Credit totals do not match! Difference: ₹{Math.abs(totalPayment - totalReceipt).toFixed(2)}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ReceiptPaymentVoucher;
