import React, { useState, useEffect, useRef } from 'react';
import { ref, push, onValue, query, orderByChild } from 'firebase/database';
import { doc, getDoc } from 'firebase/firestore';
import { realtimeDb, db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { sendMessageNotification, shouldSendNotification } from '../utils/emailNotifications';
import MessageSenderStatus from './MessageSenderStatus';
import UserPresence from './UserPresence';
import {
  Card,
  Input,
  Button,
  Avatar,
  Typography,
  Spin,
  Space,
  Divider,
  Empty,
  message as antMessage
} from 'antd';
import {
  SendOutlined,
  MessageOutlined,
  UserOutlined
} from '@ant-design/icons';

const { Text, Title } = Typography;
const { TextArea } = Input;

const ChatBox = ({ caseId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(window.location.pathname);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleRouteChange = () => {
      setCurrentRoute(window.location.pathname);
    };

    window.addEventListener('popstate', handleRouteChange);
    return () => window.removeEventListener('popstate', handleRouteChange);
  }, []);

  useEffect(() => {
    const messagesRef = ref(realtimeDb, `chats/${caseId}/messages`);
    const messagesQuery = query(messagesRef, orderByChild('timestamp'));

    const unsubscribe = onValue(messagesQuery, (snapshot) => {
      const messagesData = [];
      snapshot.forEach((childSnapshot) => {
        messagesData.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      setMessages(messagesData);
      setLoading(false);
      scrollToBottom();
    });

    return () => unsubscribe();
  }, [caseId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);

      const messagesRef = ref(realtimeDb, `chats/${caseId}/messages`);
      const newMessageRef = await push(messagesRef, {
        text: newMessage.trim(),
        sender: user.email,
        senderRole: user.role,
        timestamp: Date.now(),
        senderName: user.displayName || user.email
      });

      const caseDocRef = doc(db, 'cases', caseId);
      const caseSnapshot = await getDoc(caseDocRef);
      const caseData = caseSnapshot.data();

      const recipientEmail = caseData.assignedAgent !== user.email
        ? caseData.assignedAgent
        : caseData.email;

      const notificationParams = {
        recipientEmail: recipientEmail,
        senderName: user.displayName || user.email,
        senderEmail: user.email,
        caseId: caseId,
        messageText: newMessage.trim()
      };

      const shouldSend = await shouldSendNotification(
        currentRoute,
        caseId,
        caseId,
        recipientEmail
      );

      if (shouldSend) {
        try {
          await sendMessageNotification(notificationParams);
          antMessage.success('Notification sent');
        } catch (emailError) {
          antMessage.error('Failed to send notification');
        }
      }

      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      antMessage.error('Message sending failed');
    } finally {
      setSending(false);
    }
  };

  const MessageItem = ({ message }) => {
    const isCurrentUser = message.sender === user.email;
    const displayName = message.senderName || message.sender || 'User';
    const avatarLetter = displayName.charAt(0).toUpperCase();

    return (
      <div
        className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-4`}
      >
        <Space align="start" className="max-w-[85%] md:max-w-[70%]">
          {!isCurrentUser && (
            <Avatar
              icon={<UserOutlined />}
              className={message.senderRole === 'admin' ? 'bg-blue-500' : 'bg-green-500'}
            >
              {avatarLetter}
            </Avatar>
          )}
          <div className="flex flex-col">
            {!isCurrentUser && (
              <Text type="secondary" className="text-xs">
                {displayName}
              </Text>
            )}
            <div
              className={`p-2 md:p-3 rounded-lg break-words ${
                isCurrentUser 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              {message.text}
            </div>
            <Text type="secondary" className="text-xs">
              {new Date(message.timestamp).toLocaleString()}
            </Text>
          </div>
          {isCurrentUser && (
            <Avatar
              icon={<UserOutlined />}
              className={message.senderRole === 'admin' ? 'bg-blue-500' : 'bg-green-500'}
            >
              {avatarLetter}
            </Avatar>
          )}
        </Space>
      </div>
    );
  };

  if (loading) {
    return (
      <Card className="w-full">
        <div className="flex justify-center p-10">
          <Spin size="large" />
        </div>
      </Card>
    );
  }

  return (
    <Card
      title={
        <Space>
          <MessageOutlined />
          <Title level={5} className="m-0" style={{marginBottom:'0px'}}>
            {isMobile ? 'Chat' : 'Case Communication'}
          </Title>
        </Space>
      }
      extra={<MessageSenderStatus caseId={caseId} />}
      className="mt-6 w-full"
      styles={{
        body: {
          height: isMobile ? 'calc(100vh - 200px)' : '500px',
          display: 'flex',
          flexDirection: 'column',
          padding: isMobile ? '0 12px' : '0 24px'
        }
      }}
    >
      <UserPresence />
      <div className="flex-1 overflow-y-auto py-3">
        {messages.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No messages yet"
          />
        ) : (
          messages.map(message => (
            <MessageItem key={message.id} message={message} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <Divider className="my-3" />

      <form onSubmit={handleSendMessage} className="mt-auto">
        <Space.Compact className="w-full">
          <TextArea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            autoSize={{ maxRows: isMobile ? 3 : 4 }}
            onPressEnter={(e) => {
              if (!e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
            className="w-full"
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSendMessage}
            loading={sending}
            className="h-auto"
          >
            {isMobile ? '' : 'Send'}
          </Button>
        </Space.Compact>
      </form>
    </Card>
  );
};

export default ChatBox;