import React, { useState, useEffect } from 'react';
import {
    Card,
    Table,
    Tag,
    Button,
    Tabs,
    Form,
    Input,
    Select,
    message,
    Space,
    Typography,
    Badge,
    Tooltip,
    Divider,
    Row,
    Col,
    Statistic
} from 'antd';
import {
    SendOutlined,
    MessageOutlined,
    WhatsAppOutlined,
    MailOutlined,
    HistoryOutlined,
    SettingOutlined,
    CheckCircleOutlined,
    ExclamationCircleOutlined,
    ClockCircleOutlined,
    RobotOutlined
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

const CommunicationCenter: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);
    const [stats, setStats] = useState({ pendingCount: 0 });
    const [form] = Form.useForm();

    const fetchHistory = async () => {
        try {
            // For now using mock/local until real API integrated
            // const response = await axios.get('/api/v1/notifications/history');
            // setHistory(response.data);

            // Mock data for UI demonstration
            setHistory([
                {
                    id: 1,
                    memberNo: '1024',
                    member: { firstName: 'Amit', lastName: 'Kumar' },
                    channel: 'SMS',
                    type: 'TRANSACTION',
                    message: 'Your payment of ₹5000 has been received. Receipt #V-201.',
                    status: 'SENT',
                    sentAt: new Date().toISOString(),
                    recipient: '9876543210'
                },
                {
                    id: 2,
                    memberNo: '2015',
                    member: { firstName: 'Priya', lastName: 'Sharma' },
                    channel: 'WHATSAPP',
                    type: 'EMI_ALERT',
                    message: 'Reminder: Your EMI for February is due on 05/02/2026.',
                    status: 'PENDING',
                    sentAt: null,
                    recipient: '9123456789'
                },
                {
                    id: 3,
                    memberNo: '3042',
                    member: { firstName: 'Rajesh', lastName: 'Singh' },
                    channel: 'EMAIL',
                    type: 'MONTHLY_SUMMARY',
                    message: 'Monthly Statement for January 2026 is now available.',
                    status: 'FAILED',
                    errorMessage: 'Invalid email address format',
                    sentAt: null,
                    recipient: 'rajesh.com'
                }
            ]);
        } catch (error) {
            console.error('Failed to fetch history', error);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const handleSendManual = async (values: any) => {
        setLoading(true);
        try {
            // await axios.post('/api/v1/notifications/send-manual', values);
            message.success('Message queued for delivery!');
            form.resetFields();
            fetchHistory();
        } catch (error) {
            message.error('Failed to queue message');
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            title: 'Recipient',
            key: 'recipient',
            render: (record: any) => (
                <Space direction="vertical" size={0}>
                    <Text strong>{record.member?.firstName} {record.member?.lastName}</Text>
                    <Text type="secondary" size="small">#{record.memberNo} | {record.recipient}</Text>
                </Space>
            ),
        },
        {
            title: 'Channel',
            dataIndex: 'channel',
            key: 'channel',
            render: (channel: string) => {
                const icons = {
                    SMS: <MessageOutlined style={{ color: '#1890ff' }} />,
                    WHATSAPP: <WhatsAppOutlined style={{ color: '#52c41a' }} />,
                    EMAIL: <MailOutlined style={{ color: '#faad14' }} />
                };
                return (
                    <Tag icon={icons[channel]} color={channel === 'WHATSAPP' ? 'green' : channel === 'SMS' ? 'blue' : 'gold'}>
                        {channel}
                    </Tag>
                );
            }
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type: string) => <Tag color="default">{type.replace('_', ' ')}</Tag>
        },
        {
            title: 'Message',
            dataIndex: 'message',
            key: 'message',
            ellipsis: true,
            render: (text: string) => (
                <Tooltip title={text}>
                    <Text style={{ maxWidth: 250 }} ellipsis>{text}</Text>
                </Tooltip>
            )
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string, record: any) => {
                let icon = <ClockCircleOutlined />;
                let color = 'default';
                if (status === 'SENT') { icon = <CheckCircleOutlined />; color = 'success'; }
                if (status === 'FAILED') { icon = <ExclamationCircleOutlined />; color = 'error'; }

                return (
                    <Tooltip title={record.errorMessage}>
                        <Tag icon={icon} color={color}>{status}</Tag>
                    </Tooltip>
                );
            }
        },
        {
            title: 'Time',
            dataIndex: 'sentAt',
            key: 'sentAt',
            render: (date: string) => date ? new Date(date).toLocaleTimeString() : 'Pending'
        }
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ padding: '24px' }}
        >
            <Row gutter={[24, 24]}>
                <Col span={24}>
                    <Card className="glass-card" style={{ borderRadius: '15px', border: 'none', boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)' }}>
                        <Row align="middle" justify="space-between">
                            <Col>
                                <Title level={2} style={{ margin: 0 }}>
                                    <RobotOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
                                    Communication Hub
                                </Title>
                                <Paragraph type="secondary">Manage SMS, WhatsApp, and Email alerts for your members</Paragraph>
                            </Col>
                            <Col>
                                <Space size="middle">
                                    <Statistic title="Pending" value={12} prefix={<ClockCircleOutlined />} valueStyle={{ color: '#faad14' }} />
                                    <Divider type="vertical" style={{ height: '40px' }} />
                                    <Statistic title="Sent Today" value={854} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} />
                                </Space>
                            </Col>
                        </Row>
                    </Card>
                </Col>

                <Col span={16}>
                    <Card
                        title={<span><HistoryOutlined /> Delivery Logs</span>}
                        className="glass-card"
                        style={{ borderRadius: '15px' }}
                        extra={<Button icon={<HistoryOutlined />} onClick={fetchHistory}>Refresh</Button>}
                    >
                        <Table
                            dataSource={history}
                            columns={columns}
                            rowKey="id"
                            pagination={{ pageSize: 10 }}
                            size="middle"
                        />
                    </Card>
                </Col>

                <Col span={8}>
                    <Card
                        title={<span><SendOutlined /> Manual Push</span>}
                        className="glass-card"
                        style={{ borderRadius: '15px' }}
                    >
                        <Form form={form} layout="vertical" onFinish={handleSendManual}>
                            <Form.Item
                                name="memberNo"
                                label="Member Number"
                                rules={[{ required: true, message: 'Please input member number' }]}
                            >
                                <Input placeholder="Enter MBNO (e.g., 1024)" />
                            </Form.Item>

                            <Form.Item
                                name="channel"
                                label="Channel"
                                rules={[{ required: true }]}
                                initialValue="SMS"
                            >
                                <Select>
                                    <Option value="SMS"><MessageOutlined /> SMS</Option>
                                    <Option value="WHATSAPP"><WhatsAppOutlined /> WhatsApp</Option>
                                    <Option value="EMAIL"><MailOutlined /> Email</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="recipient"
                                label="Recipient Override"
                                extra="Leave blank to use Member's registered detail"
                            >
                                <Input placeholder="Phone or Email" />
                            </Form.Item>

                            <Form.Item
                                name="message"
                                label="Message Content"
                                rules={[{ required: true, message: 'Message cannot be empty' }]}
                            >
                                <TextArea rows={4} placeholder="Type your message here..." />
                            </Form.Item>

                            <Form.Item>
                                <Button
                                    type="primary"
                                    icon={<SendOutlined />}
                                    htmlType="submit"
                                    block
                                    loading={loading}
                                    style={{ borderRadius: '8px', height: '40px', background: 'linear-gradient(90deg, #1890ff 0%, #001529 100%)', border: 'none' }}
                                >
                                    Send Now
                                </Button>
                            </Form.Item>
                        </Form>
                    </Card>

                    <Card
                        style={{ marginTop: '24px', borderRadius: '15px', background: '#f0f5ff' }}
                        title={<span><SettingOutlined /> Auto-Triggers</span>}
                    >
                        <Space direction="vertical" style={{ width: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text>EMI Deficit Alert (8:00 AM)</Text>
                                <Badge status="processing" text="Active" />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text>Transaction Alerts</Text>
                                <Badge status="processing" text="Active" />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text>Monthly Summary (EOF Month)</Text>
                                <Badge status="warning" text="Scheduled" />
                            </div>
                            <Button ghost type="primary" block style={{ marginTop: '12px' }}>Configure Triggers</Button>
                        </Space>
                    </Card>
                </Col>
            </Row>

            <style>{`
        .glass-card {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }
        .ant-card-head {
          border-bottom: 1px solid rgba(0,0,0,0.05) !important;
          background: transparent !important;
        }
      `}</style>
        </motion.div>
    );
};

export default CommunicationCenter;
