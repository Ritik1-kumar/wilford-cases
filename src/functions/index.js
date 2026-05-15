const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

exports.deleteAgent = functions.https.onCall(async (data, context) => {
  // Verify the caller is an admin
  if (!context.auth || !context.auth.token.admin) {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can delete agents');
  }

  const { agentId } = data;

  try {
    // Delete from Authentication
    await admin.auth().deleteUser(agentId);
    // Delete from Firestore
    await admin.firestore().doc(`users/${agentId}`).delete();
    
    return { success: true };
  } catch (error) {
    throw new functions.https.HttpsError('internal', error.message);
  }
});

exports.createAgent = functions.https.onCall(async (data, context) => {
  // Check if requester is admin
  if (!context.auth || !(await isAdmin(context.auth.uid))) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Only admins can create new agents'
    );
  }

  try {
    // Generate random password
    const password = Math.random().toString(36).slice(-8);

    // Create user in Firebase Auth
    const userRecord = await admin.auth().createUser({
      email: data.email,
      password: password,
      emailVerified: false,
    });

    // Add user to Firestore
    await admin.firestore().collection('users').doc(userRecord.uid).set({
      email: data.email,
      role: 'agent',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      status: 'active'
    });

    // Return credentials to be sent via EmailJS
    return { 
      success: true, 
      credentials: {
        email: data.email,
        password: password
      }
    };
  } catch (error) {
    throw new functions.https.HttpsError('internal', error.message);
  }
});

async function isAdmin(uid) {
  const userDoc = await admin.firestore().collection('users').doc(uid).get();
  return userDoc.exists && userDoc.data().role === 'admin';
}