import emailjs from '@emailjs/browser';
import { getDatabase, ref, get } from 'firebase/database';

// Configuration for EmailJS
const EMAIL_JS_SERVICE_ID = 'service_rm2gqek';
const EMAIL_JS_TEMPLATE_ID = 'template_ky7gl8d';
const EMAIL_JS_PUBLIC_KEY = '5-96IJGiBn2ND4n1k';

// Initialize EmailJS with your public key
emailjs.init(EMAIL_JS_PUBLIC_KEY);

/**
 * Send email notification for a new message
 * @param {Object} params - Notification parameters
 * @param {string} params.recipientEmail - Email of the recipient
 * @param {string} params.senderName - Name of the sender
 * @param {string} params.senderEmail - Email of the sender
 * @param {string} params.caseId - ID of the case
 * @param {string} params.messageText - Text of the message
 * @returns {Promise<void>}
 */
export const sendMessageNotification = async (params) => {
    try {
        const result = await emailjs.send(
            EMAIL_JS_SERVICE_ID,
            EMAIL_JS_TEMPLATE_ID,
            {
                recipient_email: params.recipientEmail,
                sender_name: params.senderName,
                sender_email: params.senderEmail,
                case_id: params.caseId,
                message_text: params.messageText
            }
        );
        return result;
    } catch (error) {
        throw error;
    }
};

/**
 * Check if notification should be sent based on user presence
 * @param {string} currentPath - Current route path
 * @param {string} currentCaseId - Currently viewed case ID
 * @param {string} messageCaseId - Case ID of the new message
 * @param {string} recipientEmail - Email of the recipient
 * @returns {Promise<boolean>} - Whether notification should be sent
 */
export const shouldSendNotification = async (currentPath, currentCaseId, messageCaseId, recipientEmail) => {
    // Ensure case ID comparison is string-based and exact
    const isNotOnCasePage = !currentPath.includes(`/case/${currentCaseId}`) ||
        currentPath !== `/case/${currentCaseId}`;

    try {
        const db = getDatabase();
        const userStatusRef = ref(db, 'users');
        const snapshot = await get(userStatusRef);
        const users = snapshot.val() || {};

        const userStatus = Object.values(users).find(
            user => user.email === recipientEmail
        );

        const isOffline = !userStatus || userStatus.status === 'offline';

        // Notification should be sent if not on exact case page or user is offline
        return isNotOnCasePage || isOffline;
    } catch (error) {
        return true; // Default to sending notification if status check fails
    }
};

// Export both functions as named exports
export default {
    sendMessageNotification,
    shouldSendNotification
};