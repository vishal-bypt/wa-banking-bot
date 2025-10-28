# WhatsApp Banking Bot

A WhatsApp banking bot using Baileys library that provides various banking services through a menu-driven interface.

## Features

- Balance & Transaction Enquiries
  - Check Account Balance
  - Mini Statement (Last 5 Transactions)
  - Account Summary

- Card Management
  - Block/Unblock Debit Card
  - Request New/Replacement Card
  - Card Status Check

- Fund Transfers
  - Transfer to Own Accounts
  - Transfer to Registered Payees

- Service Requests
  - Cheque Book Request
  - Statement Request (Email/PDF)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the bot:
```bash
npm start
```

3. Scan the QR code that appears in the terminal with your WhatsApp.

## WhatsApp API Token (required)

This project sends messages through the Meta/WhatsApp Cloud API and requires a valid API access token. The token expires and must be rotated when it does.

Steps to obtain/refresh and configure the token:

- Obtain or generate a token from your Meta (Facebook) Developer / Business Manager account for the WhatsApp app. If you already have a token, you can use it, but short-lived tokens will expire.
- For production, prefer a long-lived token or a server-side refresh flow (system user + app access tokens). See your Meta Developers console for guidance.
- Set the token in your environment instead of committing it to source. Example (PowerShell, session-only):

```powershell
# $env:WHATSAPP_API_TOKEN = 'EAA...'
$env:WHATSAPP_API_TOKEN = '<your-token-here>'
```

To persist the variable across sessions (Windows), use `setx` (restart required):

```powershell
setx WHATSAPP_API_TOKEN "<your-token-here>"
```

If you receive an error like:

```
Error validating access token: Session has expired ... (OAuthException code 190)
```

Then the token is expired or invalid. Generate a new token in the Developer Console and update `WHATSAPP_API_TOKEN` accordingly.

Security notes:

- Never commit your access token to source control.
- Use environment variables or a secrets manager for production.
- Consider rotating tokens periodically and automating renewal where possible.

## Test Users

The bot comes with 4 test users:

1. John Doe
   - Phone: 1234567890
   
2. Jane Smith
   - Phone: 9876543210
   
3. Mike Johnson
   - Phone: 5556667777
   
4. Sarah Wilson
   - Phone: 4445556666

To test with different users, send messages from different phone numbers listed above.

## Usage

1. Send "Hi" or "Hello" to start the conversation
2. The bot will verify if your number is registered
3. If registered, you'll see a menu with various banking options
4. Select options by clicking on the provided buttons

## Note

This is a demo bot with dummy data. For security reasons, certain features like fund transfers are restricted to mobile banking app or branch visits.