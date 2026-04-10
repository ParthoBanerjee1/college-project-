# Google Sign-In Setup Guide

This guide explains how to enable Google Sign-In for your College ERP Dashboard.

## Overview

Your app now has optional Google Sign-In authentication. Users can:
- Sign in with their Google account (must be registered in the system first)
- Sign up with their Google account (auto-creates account if enabled)

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Select a Project"** → **"NEW PROJECT"**
3. Enter project name: `college-erp` (or your preference)
4. Click **"CREATE"**

## Step 2: Enable Google Identity Services

1. In the Cloud Console, go to **APIs & Services** → **Library**
2. Search for **"Google Identity Services"**
3. Click on it and click **"ENABLE"**

## Step 3: Create OAuth 2.0 Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. If prompted, click **"CONFIGURE CONSENT SCREEN"** first:
   - Select **"External"** for User Type
   - Click **"CREATE"**
   - Fill in the OAuth consent screen:
     - App name: `College ERP`
     - User support email: Your email
     - Developer contact: Your email
   - Click **"SAVE AND CONTINUE"** through all pages

4. Back to Credentials, click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
5. Choose **"Web application"**
6. Add Authorized Redirect URIs:
   ```
   http://localhost:8000/signin.html
   http://localhost:5000/api/google-login
   http://127.0.0.1:8000/signin.html
   http://127.0.0.1:5000/api/google-login
   ```
   
   (Add production URLs later when deployed)

7. Click **"CREATE"**
8. Copy your **Client ID** (you'll need this)

## Step 4: Add Google Client ID to Your App

### In `signin.html`, replace `YOUR_GOOGLE_CLIENT_ID` with your actual ID:

**Find these two lines and update them:**

Line ~8:
```html
<div id="g_id_onload" data-client_id="YOUR_GOOGLE_CLIENT_ID" data-callback="handleGoogleCredentialResponse">
```

Line ~195 in `auth-new.css` section or search for `data-client_id`:
```html
data-client_id="YOUR_GOOGLE_CLIENT_ID"
```

Replace `YOUR_GOOGLE_CLIENT_ID` with your actual Client ID from Google Cloud Console.

### In `auth.js`, find and update:
Search for `'YOUR_GOOGLE_CLIENT_ID'` and replace it with your actual Google Client ID.

**Example:**
```javascript
// Before:
client_id: 'YOUR_GOOGLE_CLIENT_ID',

// After:
client_id: '123456789-abcdef1234567890.apps.googleusercontent.com',
```

## Step 5: Test Google Sign-In

1. **Start your server:**
   ```powershell
   npm start
   ```

2. **Start frontend server:**
   ```powershell
   npx http-server -p 8000
   ```

3. **Open the app:**
   - Go to `http://localhost:8000/welcome.html`
   - Click on **Sign In**
   - You should see the **"Sign in with Google"** button

4. **Test Sign-In:**
   - Click the Google button
   - Sign in with your Google account
   - You should be redirected to the dashboard

## How It Works

### Sign-In Flow
```
User clicks Google Sign-In button
    ↓
Google Identity Services handles authentication
    ↓
Returns JWT credential token
    ↓
Token sent to `/api/google-login` endpoint
    ↓
Backend verifies token and finds/creates student
    ↓
User logged in and redirected to dashboard
```

### Backend Implementation
- **Endpoint:** `POST /api/google-login`
- **Location:** `server.js`
- **Features:**
  - Verifies Google JWT token
  - Finds existing student account by email
  - Auto-creates account if enabled
  - Stores user session in localStorage
  - Uses bcrypt for secure password handling

## Optional: Enable Auto Sign-Up

By default, only existing students can sign in with Google.

To allow **auto sign-up** for new Google users:

1. Open `auth.js`
2. Find the `handleGoogleCredentialResponse` function
3. Change:
   ```javascript
   autoSignUp: false  // ← Change to true
   ```

Now new Google accounts will automatically create a student profile.

## Troubleshooting

### "Credential is null" Error
- Make sure your **Authorized Redirect URIs** match exactly
- Check that your Client ID is correct
- Ensure Google Identity Services library is loaded (check browser console)

### Button Not Appearing
- Check that Google Client ID is set correctly
- Make sure you're accessing via `localhost:8000` (not just `file://`)
- Check browser console for errors

### Token Verification Failed
- Verify your backend is running on `http://localhost:5000`
- Check that the endpoint `/api/google-login` exists
- Review server.js logs for detailed error messages

### Sign-In Works But Can't Find Student
- The email from your Google account must match an existing student email
- Or enable auto sign-up in `auth.js`

## Security Notes

⚠️ **For Production:**

1. **Set environment variable** for Client ID:
   ```powershell
   $env:GOOGLE_CLIENT_ID = "your-client-id"
   ```

2. **Update Authorized Redirect URIs** for your domain:
   ```
   https://yourdomain.com/signin.html
   https://yourdomain.com/api/google-login
   ```

3. **Implement proper token verification:**
   ```powershell
   npm install google-auth-library
   ```
   Then update `server.js` to use the library for verification

4. **Never expose Client ID in code** for production

## Advanced: Proper Token Verification

For production, install and use Google's auth library:

```powershell
npm install google-auth-library
```

Update `server.js` to use proper verification:

```javascript
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// In /api/google-login endpoint:
const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID
});
const payload = ticket.getPayload();
const googleId = payload['sub'];
```

## Support

If you encounter issues:
1. Check browser console (F12 → Console tab)
2. Check server logs
3. Verify all configuration steps above
4. Check Google Cloud Console for credential limits
