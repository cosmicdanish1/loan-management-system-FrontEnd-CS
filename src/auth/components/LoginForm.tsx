import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, Card, Typography, Alert, Spin } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

const { Title } = Typography;

const LoginForm: React.FC = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading, error, clearError } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        clearError();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  const onFinish = async (values: { username: string; password: string }) => {
    try {
      setIsSubmitting(true);
      await login(values);
      navigate('/');
    } catch (err) {
      // Error is handled by the auth context
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    form.resetFields();
  };

  const handleCancel = () => {
    // In a desktop app, you might want to close the window or show a confirmation
    if (window.electron) {
      window.electron.ipcRenderer.send('app-quit');
    } else {
      window.close();
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <Card className="w-full max-w-md shadow-lg">
        <div className="text-center mb-6">
          <Title level={3}>Login to Your Account</Title>
        </div>

        {error && (
          <Alert
            message="Login Failed"
            description={error}
            type="error"
            showIcon
            className="mb-4"
            closable
            onClose={clearError}
          />
        )}

        <Form
          form={form}
          name="login"
          onFinish={onFinish}
          layout="vertical"
          className="w-full"
        >
          <Form.Item
            name="username"
            rules={[
              { required: true, message: 'Please input your username!' },
              { min: 3, message: 'Username must be at least 3 characters' },
            ]}
          >
            <Input
              prefix={<UserOutlined className="text-gray-400" />}
              placeholder="Username"
              size="large"
              disabled={isLoading || isSubmitting}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Please input your password!' },
              { min: 6, message: 'Password must be at least 6 characters' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-gray-400" />}
              type="password"
              placeholder="Password"
              size="large"
              disabled={isLoading || isSubmitting}
            />
          </Form.Item>

          <div className="flex justify-between mt-6">
            <Button
              type="default"
              onClick={handleCancel}
              disabled={isLoading || isSubmitting}
              className="w-1/3"
            >
              Cancel
            </Button>
            <Button
              type="default"
              onClick={handleClear}
              disabled={isLoading || isSubmitting}
              className="w-1/3"
            >
              Clear
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading || isSubmitting}
              className="w-1/3"
            >
              {isLoading || isSubmitting ? 'Logging in...' : 'Login'}
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default LoginForm;
