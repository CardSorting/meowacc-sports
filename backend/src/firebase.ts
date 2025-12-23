import * as admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Firebase Admin
// Check if already initialized to avoid hot-reload errors
if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
            projectId: process.env.FIREBASE_PROJECT_ID // targeted project
        });
        console.log('Firebase Admin initialized.');
    } catch (error) {
        console.error('Firebase Admin initialization error:', error);
    }
}

export const db = getFirestore();
export const auth = getAuth();
