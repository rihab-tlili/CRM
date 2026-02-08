const app = require('./app');
const http = require('http');
require('dotenv').config();

const port = process.env.PORT || 5000;
const server = http.createServer(app);

const fs = require('fs');
const path = require('path');
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});