require('dotenv').config();
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { setupConnectionHandler } = require('./src/socket/connectionHandler');
const { setupTelnyxConnectionHandler } = require('./src/socket/telnyxConnectionHandler');
const { setupWhatsAppLiveHandler } = require('./src/socket/whatsappLiveSocket');
const { setupChatConnectionHandler } = require('./src/socket/chatConnectionHandler');
const { setupBaileysSocketHandler } = require('./src/socket/baileysSocket');
const { WhatsAppInboundRouter } = require('./src/services/WhatsAppInboundRouter');
const app = express();
app.use(cors({ origin: true, credentials: true }));

// Capture raw body for Meta signature verification on the WhatsApp webhook
app.use((req, res, next) => {
  if (req.path.startsWith('/api/whatsapp/webhook')) {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      req.rawBody = data;
      try { req.body = data ? JSON.parse(data) : {}; } catch (e) { req.body = {}; }
      next();
    });
  } else {
    next();
  }
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const path = require('path');

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'SISTec AI Server',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});


app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'GovAssistAI Server',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

app.use(express.static(path.join(__dirname, '../client')));

// Serve uploads statically
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

const uploadRouter = require('./src/routes/upload');
app.use('/api/upload', uploadRouter);

const agentsRouter = require('./src/routes/agents');
app.use('/api/agents', agentsRouter);

const phoneNumbersRouter = require('./src/routes/phoneNumbers');
app.use('/api/phonenumbers', phoneNumbersRouter);

const crmRouter = require('./src/routes/crm');
app.use('/api/crm', crmRouter);

const authRouter = require('./src/routes/auth');
app.use('/api/auth', authRouter);

const whatsAppRouter = require('./src/routes/whatsapp');
app.use('/api/whatsapp', whatsAppRouter);

const syncRouter = require('./src/routes/sync');
app.use('/api/sync', syncRouter);

const conversationsRouter = require('./src/routes/conversations');
app.use('/api/conversations', conversationsRouter);

const schemesRouter = require('./src/routes/schemes');
app.use('/api/schemes', schemesRouter);

const baileysRouter = require('./src/routes/baileys');
app.use('/api/baileys', baileysRouter);

const usersRouter = require('./src/routes/users');
app.use('/api/users', usersRouter);

const collegeRouter = require('./src/routes/college');
app.use('/api/college', collegeRouter);

const knowledgeRouter = require('./src/routes/knowledge');
app.use('/api/knowledge', knowledgeRouter);

const flowsRouter = require('./src/routes/flows');
app.use('/api/flows', flowsRouter);

// WhatsApp webhooks. Mounted as :instanceId so a single server can serve
// many businesses. The router handles both GET (handshake) and POST (events).
app.all('/api/whatsapp/webhook', (req, res) => WhatsAppInboundRouter.handle(req, res));
app.all('/api/whatsapp/webhook/:instanceId', (req, res) => WhatsAppInboundRouter.handle(req, res));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'realtime-voice-service' });
});

// Telnyx TeXML (and Twilio TwiML-compatible) Webhook to Answer Call and Start Stream
app.post(['/api/telnyx/webhook', '/api/voice/twiml'], (req, res) => {
  // In production, set SERVER_URL in your .env file
  // For local testing, it should be your ngrok domain (e.g. your-id.ngrok-free.app)
  const serverUrl = process.env.SERVER_URL || req.get('host');
  
  // TeXML sends the dialed number in the 'To' field
  const to = req.body.To || '';
  const toQuery = to ? `?to=${encodeURIComponent(to)}` : '';
  
  const texml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <Stream url="wss://${serverUrl}/telnyx-media${toQuery}" track="inbound_track" bidirectionalMode="rtp" bidirectionalCodec="PCMU" />
  </Connect>
</Response>`;

  res.type('application/xml');
  res.send(texml);
});

const server = http.createServer(app);

// Initialize WebSocket server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  console.log(`[Server] New WebSocket connection established on path: ${req.url}`);

  // Parse URL to handle query parameters
  const urlParts = req.url.split('?');
  const pathname = urlParts[0];
  const queryParams = new URLSearchParams(urlParts[1] || '');

  if (pathname === '/telnyx-media') {
    const to = queryParams.get('to');
    setupTelnyxConnectionHandler(ws, req, to);
  } else if (pathname === '/wa-live') {
    setupWhatsAppLiveHandler(ws, req);
  } else if (pathname === '/chat') {
    setupChatConnectionHandler(ws, req);
  } else if (pathname === '/baileys') {
    setupBaileysSocketHandler(ws, req);
  } else {
    setupConnectionHandler(ws, req);
  }
});

const PORT = process.env.VOICE_PORT || 8083;
server.listen(PORT, () => {
  console.log(`College AI Assistant Service running on http://localhost:${PORT}`);
  console.log(`WebSocket server listening on ws://localhost:${PORT}`);
  const { ensureCollegeSeeded } = require('./src/seed/seedCollege');
  const { knowledgeService } = require('./src/services/rag/KnowledgeService');
  ensureCollegeSeeded({ knowledgeService }).catch((err) => {
    console.warn('[Server] Startup seed skipped/failed:', err.message);
  });
});
