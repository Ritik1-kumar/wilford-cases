import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getFunctions } from 'firebase/functions';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
    apiKey: "AIzaSyC4_31gy3XEL3ACVXowj-4BEkNX91fIUks",
    authDomain: "wilford-cases.firebaseapp.com",
    projectId: "wilford-cases",
    storageBucket: "wilford-cases.firebasestorage.app",
    messagingSenderId: "291186411096",
    appId: "1:291186411096:web:818050d782413935176c2d",
    measurementId: "G-LFL8V9DW0Q",
    databaseURL: "https://wilford-cases-default-rtdb.firebaseio.com/"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const functions = getFunctions(app);
const realtimeDb = getDatabase(app);

export { 
    app,
    db,
    auth,
    functions,
    realtimeDb,
    firebaseConfig 
};