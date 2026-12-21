// Đặt tại api/chat/completions.js
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Chỉ nhận POST');
  try {
    const r = await fetch('https://api.nhubcode.io.vn/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: req.headers.authorization || '' },
      body: JSON.stringify(req.body)
    });
    res.setHeader('Content-Type', r.headers.get('content-type') || 'application/json');
    res.status(r.status);
    for await (const chunk of r.body) res.write(chunk);
    res.end();
  } catch (e) {
    if (res.headersSent) return res.end();
    res.status(502).send('Vercel không kết nối được tới API: ' + e.message);
  }
};
