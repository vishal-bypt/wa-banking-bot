import makeWASocket, { useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import pino from 'pino';

// Directory where auth state will be saved after QR scan
const AUTH_DIR = './auth_info';

async function startWhatsAppClient() {
  try {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
      logger: pino({ level: 'info' }),
      auth: state,
      version,
      // we will print the QR ourselves using qrcode-terminal
      printQRInTerminal: false,
    });

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        console.log('\n=== Scan this QR with your WhatsApp mobile app ===\n');
        qrcode.generate(qr, { small: true });
        console.log('\nIf the QR does not show, open your phone WhatsApp -> Settings -> Linked devices -> Link a device and scan the QR above.');
      }

      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
        console.log('connection closed, reconnecting:', shouldReconnect, lastDisconnect?.error);
        // remove auth file if logged out so a fresh QR is requested next time
        if (!shouldReconnect) {
          console.log('Logged out. You will need to re-scan the QR to re-authenticate.');
        } else {
          // try reconnecting
          startWhatsAppClient();
        }
      } else if (connection === 'open') {
        console.log('WhatsApp connection established');
      }
    });

    // Persist credentials when they update
    sock.ev.on('creds.update', async () => {
      try { await saveCreds(); } catch (e) { console.warn('Failed to save creds', e); }
    });

    // Optional: simple message handler for testing
    sock.ev.on('messages.upsert', (m) => {
      // received messages
      // console.log('messages.upsert', JSON.stringify(m, null, 2));
    });

  } catch (err) {
    console.error('Failed to start WhatsApp client', err);
    process.exit(1);
  }
}

// Start when this file is executed
startWhatsAppClient();
