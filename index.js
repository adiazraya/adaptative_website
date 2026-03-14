// server.js
const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const port = process.env.PORT || 8080;
const path = require('path');

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

require('dotenv').config();

app.use(bodyParser.json());

let accessToken = '';
let sessionId = '';
let messageSequence = 1;

async function getSalesforceToken() {
    console.log('[TRACK] getSalesforceToken() called');
    const response = await fetch(`${process.env.SF_INSTANCE_URL}/services/oauth2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            'grant_type': 'client_credentials',
            'client_id': process.env.SF_CLIENT_ID,
            'client_secret': process.env.SF_CLIENT_SECRET
        })
    });
    const data = await response.json();
    accessToken = data.access_token;
    console.log('[TRACK] Token received', accessToken);
    return accessToken;
}

async function startAgentSession() {
    console.log('[TRACK] startAgentSession() called');
    const response = await fetch(`https://api.salesforce.com/einstein/ai-agent/v1/agents/${process.env.AGENT_ID}/sessions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
            "externalSessionKey": "0x000001",
            "instanceConfig": { "endpoint": process.env.SF_INSTANCE_URL },
            "streamingCapabilities": { "chunkTypes": ["Text"] },
            "bypassUser": true
        })
    });
    const data = await response.json();
    sessionId = data.sessionId;
    var message = "";
    if (data.messages.length > 0) {
        message = data.messages[0].message;
    }
    console.log('[TRACK] Session started', { sessionId: sessionId || '(empty)', messageLength: message?.length ?? 0 });
    return message;
}

app.get('/init', async (req, res) => {
    console.log('[TRACK] GET /init requested');
    try {
        await getSalesforceToken();
        const message = await startAgentSession();
        console.log('[TRACK] GET /init success');
        res.json({ message: message });
    } catch (error) {
        console.error('[TRACK] GET /init error', error?.message ?? error);
        res.status(500).json({ error: 'Error initializing session' });
    }
});

app.post('/message', async (req, res) => {
    console.log('[TRACK] POST /message', { body: req.body, sequenceId: messageSequence });
    try {
        const userMessage = req.body.message;
        if (!sessionId || !accessToken) {
            console.error('[TRACK] POST /message missing session or token', { hasSession: !!sessionId, hasToken: !!accessToken });
            return res.status(500).json({ error: 'Session not initialized. Call /init first.' });
        }
        const response = await fetch(`https://api.salesforce.com/einstein/ai-agent/v1/sessions/${sessionId}/messages`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify({ "message": { "sequenceId": messageSequence, "type": "Text", "text": userMessage } })
        });
        const data = await response.json();
        if (!response.ok) {
            console.error('[TRACK] POST /message API error', { status: response.status, body: data });
            return res.status(500).json({ error: 'Agent API error', details: data });
        }
        const reply = data.messages?.[0]?.message ?? '';
        console.log('[TRACK] POST /message response', { sequenceId: messageSequence, replyLength: reply?.length ?? 0, replyPreview: reply?.slice(0, 80) });
        res.json({ response: reply });
        messageSequence++;
    } catch (error) {
        console.error('[TRACK] POST /message error', error?.message ?? error);
        res.status(500).json({ error: 'Error sending message' });
    }
});

// Start server
app.listen(port, () => {
    console.log(`[TRACK] Server running at http://localhost:${port}`);
});