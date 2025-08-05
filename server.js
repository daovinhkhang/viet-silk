/**
 * Simple Local Server for Viet Silk Vogue
 * Chạy website local để xem hoàn chỉnh
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;

// MIME types
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject'
};

// Create server
const server = http.createServer((req, res) => {
  let pathname = url.parse(req.url).pathname;
  
  // Default to index.html
  if (pathname === '/') {
    pathname = '/index.html';
  }
  
  // Admin redirect
  if (pathname === '/admin' || pathname === '/admin/') {
    pathname = '/admin/index.html';
  }
  
  const filePath = path.join(__dirname, pathname);
  const ext = path.extname(filePath);
  const contentType = mimeTypes[ext] || 'text/plain';
  
  // Check if file exists
  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      // File not found
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>404 - Page Not Found</title>
            <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                h1 { color: #2c3e50; }
                a { color: #3498db; text-decoration: none; }
            </style>
        </head>
        <body>
            <h1>404 - Page Not Found</h1>
            <p>The page you're looking for doesn't exist.</p>
            <a href="/">← Back to Homepage</a>
        </body>
        </html>
      `);
      return;
    }
    
    // Read and serve file
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  });
});

// Start server
server.listen(PORT, () => {
  console.log('🚀 Viet Silk Vogue Server Started!');
  console.log('');
  console.log('📱 Website URLs:');
  console.log(`   Homepage:      http://localhost:${PORT}`);
  console.log(`   Products:      http://localhost:${PORT}/products.html`);
  console.log(`   Product Detail: http://localhost:${PORT}/product-detail.html`);
  console.log(`   Cart:          http://localhost:${PORT}/cart.html`);
  console.log(`   About:         http://localhost:${PORT}/about.html`);
  console.log(`   Contact:       http://localhost:${PORT}/contact.html`);
  console.log(`   Admin CMS:     http://localhost:${PORT}/admin`);
  console.log('');
  console.log('🎯 Press Ctrl+C to stop server');
  console.log('');
  console.log('✅ Website is running at: http://localhost:3000');
});

// Handle server errors
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`❌ Port ${PORT} is already in use. Try a different port.`);
  } else {
    console.log('❌ Server error:', err);
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Stopping server...');
  server.close(() => {
    console.log('✅ Server stopped successfully!');
    process.exit(0);
  });
});