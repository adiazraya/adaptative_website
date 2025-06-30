// server.js
const express = require('express');
const app = express();
const port = process.env.PORT || 8080;
const path = require('path');

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
