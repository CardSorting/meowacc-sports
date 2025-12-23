import { auth } from './src/firebase';

const email = process.argv[2] || 'admin@meowacc.com';
const password = process.argv[3] || 'password123';

async function createAdmin() {
    try {
        console.log(`Creating user: ${email}...`);

        // Check if exists
        try {
            const existingUser = await auth.getUserByEmail(email);
            console.log(`User ${email} already exists (UID: ${existingUser.uid}).`);
            return;
        } catch (error: any) {
            if (error.code !== 'auth/user-not-found') {
                throw error;
            }
        }

        // Create user
        const userRecord = await auth.createUser({
            email: email,
            password: password,
            emailVerified: true,
            displayName: 'Admin User'
        });

        console.log(`Successfully created new user: ${userRecord.uid}`);

        // Optional: Set custom admin claim
        // await auth.setCustomUserClaims(userRecord.uid, { admin: true });
        // console.log('Set admin claim.');

    } catch (error) {
        console.error('Error creating user:', error);
    }
}

createAdmin().then(() => process.exit(0));
