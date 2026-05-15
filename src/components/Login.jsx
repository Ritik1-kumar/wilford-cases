import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          const userData = userDoc.data();

          // Expanded role check to allow multiple roles
          const allowedRoles = ['admin', 'agent'];
          if (userData && allowedRoles.includes(userData.role)) {
            navigate('/dashboard');
          } else {
            // Sign out with a more informative message
            await auth.signOut();
            message.error('Unauthorized access. Insufficient permissions.');
          }
        } catch (error) {
          console.error('Error checking user role:', error);
          await auth.signOut();
          message.error('Authentication error. Please try again.');
        }
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // Verify user role in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();

      // Expanded role check to allow multiple roles
      const allowedRoles = ['admin', 'agent'];
      if (userData && allowedRoles.includes(userData.role)) {
        message.success('Login successful');
        navigate('/dashboard');
      } else {
        // Sign out if role is not authorized
        await auth.signOut();
        message.error('Unauthorized access. Insufficient permissions.');
      }
    } catch (error) {
      // Improved error handling
      if (error.code === 'auth/wrong-password') {
        message.error('Incorrect password. Please try again.');
      } else if (error.code === 'auth/user-not-found') {
        message.error('No user found with this email address.');
      } else {
        message.error('Login failed: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md shadow-lg mx-5">
        <h1 className="text-2xl font-bold text-center mb-6 font-product-sans">Admin Login</h1>
        <Form
          name="login"
          onFinish={onFinish}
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
              placeholder="Enter your email"
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password 
              size="large" 
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </Form.Item>

          <div className="text-right mb-4">
            <a 
              onClick={() => navigate('/forgot-password')}
              className="text-blue-600 hover:underline text-sm font-product-sans"
            >
              Forgot Password?
            </a>
          </div>
          
          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 font-product-sans"
            >
              Login
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Login;