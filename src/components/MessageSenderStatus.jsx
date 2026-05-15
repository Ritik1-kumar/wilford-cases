import React, { useEffect, useState } from 'react';
import { getDatabase, ref, onValue } from 'firebase/database';
import { Space, Typography } from 'antd';

const { Text } = Typography;

const MessageSenderStatus = ({ caseId }) => {
    const [senderStatuses, setSenderStatuses] = useState({});
    const db = getDatabase();

    useEffect(() => {

        if (!caseId) return;

        const chatMessagesRef = ref(db, `chats/${caseId}/messages`);
        const usersRef = ref(db, 'users');

        const unsubscribeMessages = onValue(chatMessagesRef, (messagesSnapshot) => {
            const senders = new Set();
            messagesSnapshot.forEach((childSnapshot) => {
                const message = childSnapshot.val();
                senders.add(message.sender);
            });

            const statusTracking = {};
            const unsubscribeUsers = onValue(usersRef, (usersSnapshot) => {
                const users = usersSnapshot.val() || {};

                senders.forEach((sender) => {
                    const userStatus = Object.values(users).find(
                        (user) => user.email === sender
                    );

                    statusTracking[sender] = userStatus
                        ? {
                            status: userStatus.status || 'offline',
                            lastSeen: userStatus.lastSeen,
                            displayName: userStatus.displayName || sender,
                        }
                        : {
                            status: 'unknown',
                            lastSeen: null,
                            displayName: sender,
                        };
                });

                setSenderStatuses(statusTracking);
            });

            return () => unsubscribeUsers();
        });

        return () => unsubscribeMessages();
    }, [caseId]);

    useEffect(() => {
    }, [senderStatuses]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'online':
                return 'green';
            case 'offline':
                return 'red';
            default:
                return 'gray';
        }
    };

    return (
        <Space direction="vertical" size="small">
            {Object.entries(senderStatuses).map(([sender, statusInfo]) => (
                <div
                    key={sender}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                    }}
                >
                    <div
                        style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: getStatusColor(statusInfo.status),
                        }}
                    />
                    <Text strong>{statusInfo.displayName}</Text>
                    <Text type="secondary">
                        {statusInfo.status}
                        {statusInfo.lastSeen &&
                            ` - Last seen: ${new Date(statusInfo.lastSeen).toLocaleString()}`}
                    </Text>
                </div>
            ))}
        </Space>
    );
};

export default MessageSenderStatus;
