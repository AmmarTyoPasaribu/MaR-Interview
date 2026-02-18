// =============================================
// MaR Interview - Local Development Server
// =============================================
// Run: npm run dev  →  http://localhost:3000

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Load .env file
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf-8').split('\n').forEach(line => {
        line = line.trim();
        if (line && !line.startsWith('#')) {
            const [key, ...vals] = line.split('=');
            process.env[key.trim()] = vals.join('=').trim();
        }
    });
}

// MIME types
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
};

// API route mapping
const API_ROUTES = {
    '/api/templates':       './api/templates.js',
    '/api/template-detail': './api/template-detail.js',
    '/api/template-delete': './api/template-delete.js',
    '/api/sessions':        './api/sessions.js',
    '/api/session-detail':  './api/session-detail.js',
    '/api/session-scores':  './api/session-scores.js',
    '/api/session-delete':  './api/session-delete.js',
    '/api/sessions-delete': './api/sessions-delete.js',
    '/api/leaderboard':     './api/leaderboard.js',
};

const PORT = 3000;

const server = http.createServer(async (req, res) => {
    const parsed = url.parse(req.url, true);
    const pathname = parsed.pathname;

    // Check API routes
    const basePath = pathname.split('?')[0];
    if (API_ROUTES[basePath]) {
        try {
            // Clear require cache for hot-reload
            const handlerPath = path.resolve(__dirname, API_ROUTES[basePath]);
            delete require.cache[handlerPath];
            // Also clear _helpers cache
            const helpersPath = path.resolve(__dirname, './api/_helpers.js');
            delete require.cache[helpersPath];

            const handler = require(handlerPath);

            // Parse body for POST/DELETE/PATCH
            let body = {};
            if (['POST', 'DELETE', 'PATCH'].includes(req.method)) {
                body = await new Promise((resolve) => {
                    let data = '';
                    req.on('data', chunk => data += chunk);
                    req.on('end', () => {
                        try { resolve(JSON.parse(data)); }
                        catch { resolve({}); }
                    });
                });
            }

            // Mock Vercel req/res
            const mockReq = {
                method: req.method,
                headers: req.headers,
                query: parsed.query,
                body: body,
            };

            const mockRes = {
                statusCode: 200,
                _headers: {},
                setHeader(key, val) { this._headers[key] = val; },
                status(code) { this.statusCode = code; return this; },
                json(data) {
                    res.writeHead(this.statusCode, {
                        'Content-Type': 'application/json',
                        ...this._headers
                    });
                    res.end(JSON.stringify(data));
                },
                end() {
                    res.writeHead(this.statusCode, this._headers);
                    res.end();
                },
            };

            await handler(mockReq, mockRes);
        } catch (err) {
            console.error('API Error:', err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Internal server error: ' + err.message }));
        }
        return;
    }

    // Serve static files
    let filePath = pathname === '/' ? '/index.html' : pathname;
    filePath = path.join(__dirname, filePath);

    if (!filePath.startsWith(__dirname)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    const ext = path.extname(filePath);
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end('<h1>404 Not Found</h1>');
            return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\n  ❌ Port ${PORT} sudah dipakai!`);
        console.error(`  Windows: netstat -ano | findstr :${PORT}  → taskkill /PID <PID> /F\n`);
        process.exit(1);
    }
    throw err;
});

server.listen(PORT, () => {
    console.log(`
  ╔═══════════════════════════════════════╗
  ║   MaR Interview Dev Server            ║
  ║   http://localhost:${PORT}              ║
  ╚═══════════════════════════════════════╝
    `);
});
