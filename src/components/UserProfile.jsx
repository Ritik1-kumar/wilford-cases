import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, message, Typography, Spin } from 'antd';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../config/firebase';
import {
    updateProfile,
    updateEmail,
    updatePassword,
    reauthenticateWithCredential,
    EmailAuthProvider
} from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const { Text } = Typography;

const UserProfile = () => {
    const { user } = useAuth();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
    const navigate = useNavigate();

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const fetchUserData = async () => {
            if (!user) {
                navigate('/login');
                return;
            }

            try {
                const userDocRef = doc(db, 'users', user.uid);
                const userDocSnap = await getDoc(userDocRef);

                if (userDocSnap.exists()) {
                    const firestoreUserData = userDocSnap.data();
                    setUserData(firestoreUserData);

                    form.setFieldsValue({
                        name: firestoreUserData.name || user.displayName || '',
                        email: firestoreUserData.email || user.email || ''
                    });
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
                message.error('Unable to load user profile');
            }
        };

        fetchUserData();
    }, [user, form, navigate]);

    const handleUpdateProfile = async (values) => {
        if (!user) {
            message.error('No user is currently logged in');
            return;
        }

        setLoading(true);
        try {
            const updates = {};
            let needsReauth = false;

            if (values.email !== userData?.email || values.newPassword) {
                needsReauth = true;
            }

            if (needsReauth) {
                if (!values.currentPassword) {
                    throw new Error('Current password is required for email or password changes');
                }
                const credential = EmailAuthProvider.credential(
                    user.email,
                    values.currentPassword
                );
                await reauthenticateWithCredential(auth.currentUser, credential);
            }

            if (values.name !== userData?.name) {
                await updateProfile(auth.currentUser, {
                    displayName: values.name
                });
                updates.name = values.name;
            }

            if (values.email !== userData?.email) {
                await updateEmail(auth.currentUser, values.email);
                updates.email = values.email;
            }

            if (values.newPassword) {
                await updatePassword(auth.currentUser, values.newPassword);
            }

            if (Object.keys(updates).length > 0) {
                const userDocRef = doc(db, 'users', user.uid);
                await updateDoc(userDocRef, updates);
            }

            message.success('Profile updated successfully');

            const updatedDocSnap = await getDoc(doc(db, 'users', user.uid));
            setUserData(updatedDocSnap.data());

            form.setFieldsValue({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error) {
            console.error('Profile update error:', error);

            switch (error.code) {
                case 'auth/wrong-password':
                    message.error('Current password is incorrect');
                    break;
                case 'auth/weak-password':
                    message.error('New password is too weak');
                    break;
                case 'auth/email-already-in-use':
                    message.error('This email is already in use');
                    break;
                default:
                    message.error('Error updating profile: ' + error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    if (!userData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spin size="large" />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Card 
                className="w-full max-w-lg shadow-lg"
                bodyStyle={{ 
                    padding: isMobile ? '16px' : '24px',
                }}
            >
                <h1 className="text-xl md:text-2xl font-bold text-center mb-4 md:mb-6">
                    User Profile
                </h1>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleUpdateProfile}
                    onValuesChange={(_, allValues) => {
                        setShowCurrentPassword(
                            allValues.newPassword && allValues.confirmPassword
                        );
                    }}
                    className="space-y-2 md:space-y-4"
                >
                    <Form.Item
                        label={<span className="text-sm md:text-base">Name</span>}
                        name="name"
                        rules={[
                            { required: true, message: 'Please input your name!' },
                            { min: 2, message: 'Name must be at least 2 characters' }
                        ]}
                    >
                        <Input 
                            size={isMobile ? 'middle' : 'large'} 
                            placeholder="Enter new name"
                            className="rounded-lg" 
                        />
                    </Form.Item>

                    <Form.Item
                        label={<span className="text-sm md:text-base">Email</span>}
                        name="email"
                        rules={[
                            { required: true, message: 'Please input your email!' },
                            { type: 'email', message: 'Please enter a valid email!' }
                        ]}
                    >
                        <Input 
                            size={isMobile ? 'middle' : 'large'} 
                            placeholder="Enter new email"
                            className="rounded-lg" 
                        />
                    </Form.Item>

                    <Form.Item
                        label={<span className="text-sm md:text-base">New Password</span>}
                        name="newPassword"
                        rules={[
                            { min: 6, message: 'Password must be at least 6 characters' }
                        ]}
                    >
                        <Input.Password
                            size={isMobile ? 'middle' : 'large'}
                            placeholder="Leave blank if no change"
                            className="rounded-lg"
                        />
                    </Form.Item>

                    <Form.Item
                        label={<span className="text-sm md:text-base">Confirm New Password</span>}
                        name="confirmPassword"
                        dependencies={['newPassword']}
                        rules={[
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('newPassword') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('The two passwords do not match'));
                                },
                            }),
                        ]}
                    >
                        <Input.Password
                            size={isMobile ? 'middle' : 'large'}
                            placeholder="Confirm new password"
                            className="rounded-lg"
                        />
                    </Form.Item>

                    {showCurrentPassword && (
                        <Form.Item
                            label={<span className="text-sm md:text-base">Current Password</span>}
                            name="currentPassword"
                            rules={[
                                { required: true, message: 'Please input your current password to make changes' }
                            ]}
                        >
                            <Input.Password
                                size={isMobile ? 'middle' : 'large'}
                                placeholder="Enter current password"
                                className="rounded-lg"
                            />
                        </Form.Item>
                    )}

                    <Form.Item className="mb-2">
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg h-auto py-2 md:py-3 text-sm md:text-base"
                        >
                            Update Profile
                        </Button>
                    </Form.Item>
                </Form>

                <div className="text-right mt-4">
                    <a
                        onClick={() => navigate('/forgot-password')}
                        className="text-blue-600 hover:underline text-sm md:text-base"
                    >
                        Forgot Password?
                    </a>
                </div>
            </Card>
        </div>
    );
};

export default UserProfile;