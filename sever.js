// Chạy: node server.js  rồi mở http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const API = 'https://api.nhubcode.io.vn/v1/chat/completions';

http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/v1/chat/completions') {
    // Chỉ nhận JSON, để trang web lạ không gọi nhờ được
    if (!(req.headers['content-type'] || '').startsWith('application/json')) return res.writeHead(415).end();
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: req.headers.authorization || '' },
        body: Buffer.concat(chunks)
      });
      const body = Buffer.from(await r.arrayBuffer());
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json' });
      res.end(body);
    } catch (e) {
      res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Máy chủ không kết nối được tới API: ' + (e.cause?.message || e.message));
    }
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(path.join(__dirname, 'chat-ai.html')));
}).listen(3000, '127.0.0.1', () => console.log('Mở http://localhost:3000'));
