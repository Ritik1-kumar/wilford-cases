import React, { useEffect, useState } from 'react';
import { getDatabase, ref, onDisconnect, set, onValue } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const UserPresence = () => {
    const [userStatus, setUserStatus] = useState({});
    const auth = getAuth();
    const db = getDatabase();

    useEffect(() => {

        const setupPresence = async () => {
            if (!auth.currentUser) {
                return;
            }

            const uid = auth.currentUser.uid;
            const userRef = ref(db, `users/${uid}`);
            const connectedRef = ref(db, '.info/connected');

            // Track connection state
            onValue(connectedRef, (snapshot) => {
                if (snapshot.val() === true) {

                    set(userRef, {
                        status: 'online',
                        lastSeen: Date.now(),
                        email: auth.currentUser.email,
                        displayName: auth.currentUser.displayName || auth.currentUser.email,
                    });

                    // Set up disconnect handling
                    onDisconnect(userRef).set({
                        status: 'offline',
                        lastSeen: Date.now(),
                        email: auth.currentUser.email,
                        displayName: auth.currentUser.displayName || auth.currentUser.email,
                    });
                }
            });
        };

        const trackOtherUsers = () => {
            const usersRef = ref(db, 'users');

            onValue(usersRef, (snapshot) => {
                const users = snapshot.val();
                setUserStatus(users || {});
            });
        };

        if (auth.currentUser) {
            setupPresence();
            trackOtherUsers();
        }

        // Cleanup on unmount
        return () => {
            if (auth.currentUser) {
                const userRef = ref(db, `users/${auth.currentUser.uid}`);
                set(userRef, {
                    status: 'offline',
                    lastSeen: Date.now(),
                    email: auth.currentUser.email,
                    displayName: auth.currentUser.displayName || auth.currentUser.email,
                });
            }
        };
    }, [auth.currentUser]);

    return null; // No visual rendering needed
};

export default UserPresence;
