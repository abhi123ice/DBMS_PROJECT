# Firebase Authentication Setup Guide

## Step 1: Enable Authentication in Firebase Console

1. Go to https://console.firebase.google.com/project/react-go-chat
2. Click **"Authentication"** in the left menu
3. Click **"Get Started"**
4. Enable **"Email/Password"** sign-in method:
   - Click on "Email/Password"
   - Toggle "Enable"
   - Click "Save"
5. Enable **"Google"** sign-in method:
   - Click on "Google"
   - Toggle "Enable"
   - Enter your project support email
   - Click "Save"

## Step 2: Get Firebase Web App Configuration

1. Go to **Project Settings** (⚙️ gear icon)
2. Scroll down to "Your apps"
3. If you don't have a Web app, click **"Add app"** → Select **Web (</>) icon**
   - App nickname: "React Go Chat Web"
   - Click "Register app"
4. Copy the `firebaseConfig` object values
5. Create `client/.env` file with these values

## Step 3: Update client/.env

Create or edit `client/.env` with your Firebase config:

```bash
# Copy from Firebase Console > Project Settings > Your apps > Web app config
VITE_FIREBASE_API_KEY=AIza...your-api-key
VITE_FIREBASE_AUTH_DOMAIN=react-go-chat.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=react-go-chat
VITE_FIREBASE_STORAGE_BUCKET=react-go-chat.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# API Configuration
VITE_WS_API_URL=ws://localhost:8080/ws
```

## Where to Find Each Value:

- **API Key**: Shown in Firebase config as `apiKey`
- **Auth Domain**: Usually `PROJECT_ID.firebaseapp.com`
- **Project ID**: Your project ID (react-go-chat)
- **Storage Bucket**: Usually `PROJECT_ID.appspot.com`
- **Messaging Sender ID**: Shown in Firebase config as `messagingSenderId`
- **App ID**: Shown in Firebase config as `appId`

## Example (from Firebase Console):

When you register a web app, you'll see something like:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC1234567890abcdefghijklmnop",
  authDomain: "react-go-chat.firebaseapp.com",
  projectId: "react-go-chat",
  storageBucket: "react-go-chat.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456"
};
```

Copy each value to your `.env` file with the `VITE_` prefix.

## Step 4: Test

After creating `.env`, restart your dev server:
```bash
cd client
npm run dev
```

You should see the login page!
