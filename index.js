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
    console.log("Getting token from Salesforce");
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
    //console.log("Token received");
    accessToken = data.access_token;
    return accessToken;
}

async function startAgentSession() {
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
    if (data.messages.length>0) {
        message = data.messages[0].message;
    }
    return message;
}

app.get('/init', async (req, res) => {
    try {
        await getSalesforceToken();
        const message = await startAgentSession();
        res.json({ message: message });
    } catch (error) {
        res.status(500).json({ error: 'Error initializing session' });
    }
});

app.post('/message', async (req, res) => {
    try {
        const userMessage = req.body.message;
        console.log(req.body);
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
        console.log(data.messages[0].message);
        res.json({ response: data.messages[0].message });
        messageSequence++;
    } catch (error) {
        res.status(500).json({ error: 'Error sending message' });
    }
});


// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});