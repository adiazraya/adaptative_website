// server.js
const express = require('express');
const path = require('path');
const crypto = require('crypto');

const app = express();
const port = process.env.PORT || 8080;

require('dotenv').config();

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

let accessToken = '';
let sessionId = '';
let messageSequence = 1;

function checkEnv() {
    const required = ['SF_INSTANCE_URL', 'SF_CLIENT_ID', 'SF_CLIENT_SECRET', 'AGENT_ID'];
    const missing = required.filter((k) => !process.env[k]);
    return missing;
}

async function parseJsonResponse(response, label) {
    const text = await response.text();
    if (!text || text.trim() === '') {
        console.error(`[TRACK] ${label} empty body`, { status: response.status });
        throw new Error(`${label}: empty response (status ${response.status})`);
    }
    try {
        return JSON.parse(text);
    } catch (e) {
        console.error(`[TRACK] ${label} invalid JSON`, { status: response.status, bodyPreview: text.slice(0, 200) });
        throw new Error(`${label}: invalid JSON (status ${response.status}) - ${text.slice(0, 100)}`);
    }
}

async function getSalesforceToken() {
    console.log('[TRACK] getSalesforceToken() called');
    const url = `${process.env.SF_INSTANCE_URL}/services/oauth2/token`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            'grant_type': 'client_credentials',
            'client_id': process.env.SF_CLIENT_ID,
            'client_secret': process.env.SF_CLIENT_SECRET
        })
    });
    const data = await parseJsonResponse(response, 'Token');
    if (data.error) {
        console.error('[TRACK] Token error', data);
        throw new Error(data.error_description || data.error || 'Token request failed');
    }
    accessToken = data.access_token;
    console.log('[TRACK] Token received', accessToken);
    return accessToken;
}

async function startAgentSession() {
    console.log('[TRACK] startAgentSession() called');
    const instanceUrl = process.env.SF_INSTANCE_URL.replace(/\/$/, '');
    const sessionUrl = `https://api.salesforce.com/einstein/ai-agent/v1/agents/${process.env.AGENT_ID}/sessions`;
    const response = await fetch(sessionUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
            externalSessionKey: crypto.randomUUID(),
            instanceConfig: { endpoint: instanceUrl + '/' },
            featureSupport: 'Sync',
            streamingCapabilities: { chunkTypes: ['Text'] },
            bypassUser: true
        })
    });
    const data = await parseJsonResponse(response, 'Session');
    if (!response.ok || data.error) {
        console.error('[TRACK] Session error', { status: response.status, body: data });
        throw new Error(data.message || data.error || `Session API ${response.status}`);
    }
    sessionId = data.sessionId;
    var message = "";
    if (data.messages && data.messages.length > 0) {
        message = data.messages[0].message;
    }
    console.log('[TRACK] Session started', { sessionId: sessionId || '(empty)', messageLength: message?.length ?? 0 });
    return message;
}

app.get('/health', (req, res) => {
    const missing = checkEnv();
    res.json({
        ok: missing.length === 0,
        env: {
            SF_INSTANCE_URL: !!process.env.SF_INSTANCE_URL,
            SF_CLIENT_ID: !!process.env.SF_CLIENT_ID,
            SF_CLIENT_SECRET: !!process.env.SF_CLIENT_SECRET,
            AGENT_ID: !!process.env.AGENT_ID
        },
        missing
    });
});

app.get('/init', async (req, res) => {
    console.log('[TRACK] GET /init requested');
    try {
        const missing = checkEnv();
        if (missing.length > 0) {
            console.error('[TRACK] GET /init missing env', missing);
            return res.status(500).json({
                error: 'Missing Heroku config vars',
                missing,
                hint: 'Run: heroku config:set SF_INSTANCE_URL=... SF_CLIENT_ID=... SF_CLIENT_SECRET=... AGENT_ID=... -a webcustomisedbyagentforce'
            });
        }
        await getSalesforceToken();
        const message = await startAgentSession();
        console.log('[TRACK] GET /init success');
        res.json({ message: message });
    } catch (error) {
        const msg = error?.message ?? String(error);
        console.error('[TRACK] GET /init error', msg);
        res.status(500).json({ error: 'Error initializing session', details: msg });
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
        const messageUrl = `https://api.salesforce.com/einstein/ai-agent/v1/sessions/${sessionId}/messages`;
        const response = await fetch(messageUrl, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify({ message: { sequenceId: messageSequence, type: 'Text', text: userMessage } })
        });
        const data = await parseJsonResponse(response, 'Message');
        if (!response.ok) {
            console.error('[TRACK] POST /message API error', { status: response.status, body: data });
            return res.status(500).json({ error: 'Agent API error', details: data });
        }
        const reply = data.messages?.[0]?.message ?? '';
        console.log('[TRACK] POST /message response', { sequenceId: messageSequence, replyLength: reply?.length ?? 0, replyPreview: reply?.slice(0, 80) });
        res.json({ response: reply });
        messageSequence++;
    } catch (error) {
        const msg = error?.message ?? String(error);
        console.error('[TRACK] POST /message error', msg);
        res.status(500).json({ error: 'Error sending message', details: msg });
    }
});

// Start server
app.listen(port, () => {
    console.log(`[TRACK] Server running at http://localhost:${port}`);
});