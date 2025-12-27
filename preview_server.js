const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 54321;

const MIME_TYPES = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'font/otf',
    '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
    // Remove query params
    const urlPath = req.url.split('?')[0];
    let filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);

    // If directory, try index.html
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
    }

    // If no extension and file doesn't exist, try adding .html
    if (!path.extname(filePath) && !fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
        filePath += '.html';
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            // Try 404
            const notFoundPath = path.join(__dirname, '404.html');
            fs.readFile(notFoundPath, (err404, data404) => {
                if (!err404) {
                    res.writeHead(404, { 'Content-Type': 'text/html' });
                    res.end(data404);
                } else {
                    res.writeHead(404);
                    res.end('404 Not Found');
                }
            });
            return;
        }

        const contentType = MIME_TYPES[path.extname(filePath)] || 'application/octet-stream';

        const headers = {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=31536000, immutable'
        };

        const acceptEncoding = req.headers['accept-encoding'];
        if (acceptEncoding && acceptEncoding.match(/\bgzip\b/) && (contentType.startsWith('text/') || contentType === 'application/json' || contentType === 'image/svg+xml')) {
            headers['Content-Encoding'] = 'gzip';
            res.writeHead(200, headers);
            const zlib = require('zlib');
            const readStream = fs.createReadStream(filePath);
            readStream.pipe(zlib.createGzip()).pipe(res);
        } else {
            res.writeHead(200, headers);
            const readStream = fs.createReadStream(filePath);
            readStream.pipe(res);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
