import React, { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePasswordReset = async (values) => {
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, values.email);
      message.success('Password reset email sent! Check your inbox.');
      
      // Redirect to login after success
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error) {
      switch (error.code) {
        case 'auth/user-not-found':
          message.error('No user found with this email address');
          break;
        case 'auth/invalid-email':
          message.error('Invalid email address');
          break;
        case 'auth/too-many-requests':
          message.error('Too many reset attempts. Please try again later.');
          break;
        default:
          message.error('Error sending password reset email: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md shadow-lg mx-5">
        <h1 className="text-2xl font-bold text-center mb-6 font-product-sans">Reset Password</h1>
        <Form
          name="forgot-password"
          onFinish={handlePasswordReset}
          layout="vertical"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please input your email!' },
              { type: 'email', message: 'Please enter a valid email!' }
            ]}
          >
            <Input 
              size="large" 
              placeholder="Enter your registered email"
            />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 font-product-sans"
            >
              Send Password Reset Email
            </Button>
          </Form.Item>

          <div className="text-center mt-4">
            <Button 
              type="link"
              className="font-product-sans"
              onClick={() => navigate('/login')}
            >
              Back to Login
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default ForgotPassword;